import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/requireAdmin';

export async function POST(request: Request) {
  const check = await requireAdmin();
  if (!check.ok) return check.response;
  const admin = check.user;

  const { name, description, Image, gender, price, size } = await request.json();

  if (!name || !description || !Image || !gender || !price || !size) {
    return NextResponse.json(
      {
        error: 'Все поля обязательны: name, description, Image, gender, price',
      },
      { status: 400 },
    );
  }

  try {
    const cloth = await prisma.cloth.create({
      data: {
        name,
        description,
        Image,
        gender,
        price,
        size,
        author: {
          connect: {
            id: admin.id,
          },
        },
      },
    });

    revalidateTag('products');
    return NextResponse.json(cloth, { status: 201 });
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: 'Failed to create cloth item' }, { status: 500 });
  }
}
