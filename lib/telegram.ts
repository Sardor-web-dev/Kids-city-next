import type { PricedItem } from '@/lib/orderItems';

type OrderForTelegram = {
  id: string;
  name: string;
  surname: string;
  adress: string;
  number: string;
  email: string;
  payment: string;
  total: number;
  items: PricedItem[];
};

/**
 * Отправляет заказ в Telegram с сервера.
 * Токен лежит в TELEGRAM_TOKEN (без NEXT_PUBLIC), поэтому в браузер он не попадает.
 * Ошибки Telegram не ломают заказ: он уже сохранён в базе.
 */
export async function notifyTelegram(order: OrderForTelegram) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatIds = (process.env.TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    console.warn('TELEGRAM_TOKEN или TELEGRAM_CHAT_IDS не заданы, уведомление не отправлено');
    return;
  }

  const api = (method: string, body: Record<string, unknown>) =>
    fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const message = `
🧾 Заказ: ${order.id}
👤 Имя: ${order.name}
👤 Фамилия: ${order.surname}
🏠 Адрес: ${order.adress}
📞 Телефон: +998${order.number}
📧 Email: ${order.email}
💳 Оплата: ${order.payment}
💰 Сумма: ${order.total.toLocaleString()} сум

Управление заказами: https://www.kidscity.uz/admin/orders
`;

  for (const chatId of chatIds) {
    try {
      for (const item of order.items) {
        const caption = `
🧾 Заказ: ${order.id}
👕 Товар: ${item.name}
🔢 Кол-во: ${item.quantity}
💵 Цена: ${(item.price * item.quantity).toLocaleString()} сум
📏 Размер: ${item.selectedSize} см
👤 Покупатель: ${order.name} ${order.surname}
`;
        await api('sendPhoto', { chat_id: chatId, photo: item.Image, caption });
      }
      await api('sendMessage', { chat_id: chatId, text: message });
    } catch (error) {
      console.error('Ошибка отправки в Telegram:', error);
    }
  }
}
