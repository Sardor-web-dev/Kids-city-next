import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { parseRequestedItems, priceItems } from '@/lib/orderItems';
import { notifyTelegram } from '@/lib/telegram';

const PAYMENTS = ['cash', 'cart'];

const text = (v: unknown, max = 200) =>
  typeof v === 'string' || typeof v === 'number' ? String(v).trim().slice(0, max) : '';

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const name = text(data.name);
    const surname = text(data.surname);
    const adress = text(data.adress, 500);
    const number = text(data.number, 30);
    const email = text(data.email);
    const payment = text(data.payment);

    if (!name || !surname || !adress || !number || !email || !PAYMENTS.includes(payment)) {
      return NextResponse.json(
        { success: false, error: 'Заполните все поля заказа.' },
        { status: 400 },
      );
    }

    const requested = parseRequestedItems(data.items);
    if (!requested) {
      return NextResponse.json(
        { success: false, error: 'Корзина пуста или повреждена.' },
        { status: 400 },
      );
    }

    // Цены, названия и фото берём из базы, а не из запроса покупателя
    const catalog = await prisma.cloth.findMany({
      where: { id: { in: requested.map(i => i.id) } },
      select: { id: true, name: true, Image: true, price: true, size: true },
    });
    const priced = priceItems(requested, catalog);
    if ('error' in priced) {
      return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    }

    // Заказ привязываем к тому, кто вошёл, а не к email из формы
    const session = await getServerSession(authOptions);
    const user = session?.user?.email
      ? await prisma.user.findUnique({ where: { email: session.user.email }, select: { id: true, isBlocked: true } })
      : null;
    if (user?.isBlocked) {
      return NextResponse.json(
        { success: false, error: 'Аккаунт заблокирован. Позвоните нам, оформим заказ по телефону.' },
        { status: 403 },
      );
    }

    const newOrder = await prisma.order.create({
      data: {
        name,
        surname,
        adress,
        number,
        email,
        payment,
        total: priced.total,
        items: priced.items,
        userId: user?.id,
      },
    });

    await notifyTelegram({ ...newOrder, items: priced.items });

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error('Ошибка при создании заказа:', error);
    return NextResponse.json(
      { success: false, error: 'Ошибка при создании заказа.' },
      { status: 500 },
    );
  }
}
