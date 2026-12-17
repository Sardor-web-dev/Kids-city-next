'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '../ui/button';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';

const OrderModal = ({ totalPrice }: { totalPrice: number }) => {
  const t = useTranslations('CartPage');
  const [open, setOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [payment, setPayment] = useState('');
  const { items, clearCart } = useCart();

  const data = [
    { name: t('name'), type: 'text', identifier: 'name' },
    { name: t('surname'), type: 'text', identifier: 'surname' },
    { name: t('adress'), type: 'text', identifier: 'adress' },
    { name: t('number'), type: 'number', identifier: 'number' },
    { name: t('email'), type: 'email', identifier: 'email' },
  ];
  const order = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fm = new FormData(e.currentTarget);
    const name = fm.get('name');
    const surname = fm.get('surname');
    const adress = fm.get('adress');
    const number = fm.get('number');
    const email = fm.get('email');

    if (!name || !surname || !adress || !number || !email || !payment) {
      toast('Пожалуйста, заполните все поля.');
      setOrdered(false);
      return;
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Цены и сумму сервер считает сам, отправляем только что и в каком размере
        body: JSON.stringify({
          name,
          surname,
          adress,
          number,
          email,
          payment,
          items: items.map(i => ({ id: i.id, quantity: i.quantity, selectedSize: i.selectedSize })),
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Ошибка отправки заказа.');
      }

      setOpen(false);
      toast('Заказ отправлен!');
      clearCart();
      setOrdered(false);
    } catch (error: any) {
      console.error('Ошибка отправки заказа:', error);
      toast(error?.message || 'Ошибка отправки заказа.');
      setOrdered(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="lg:text-md h-[40px] w-[130px] cursor-pointer rounded-md border-1 border-black bg-gray-800 font-medium text-white lg:h-[50px] lg:w-[200px] lg:rounded-lg lg:font-bold"
          >
            {t('button')}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('dialogTitle')}</DialogTitle>
            <DialogDescription>{t('dialogDescription')}</DialogDescription>
          </DialogHeader>
          <form onSubmit={order} className="flex flex-col gap-4">
            {data.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <Label className="text-right">{item.name}</Label>
                <Input
                  id={item.name}
                  name={item.identifier}
                  type={item.type}
                  className="w-[170px] lg:w-[220px]"
                />
              </div>
            ))}
            <div className="flex items-center justify-between gap-4">
              <Label className="text-right">{t('payment')}</Label>
              <Select value={payment} onValueChange={setPayment}>
                <SelectTrigger className="w-[220px] rounded-lg border lg:w-[300px]">
                  <SelectValue placeholder="Способ оплаты" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Наличные</SelectItem>
                  <SelectItem value="cart">Карта</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              {!ordered ? (
                <Button className="cursor-pointer" onClick={() => setOrdered(true)} type="submit">
                  Заказать
                </Button>
              ) : (
                <Button className="cursor-no-drop">Отправляем заказ...</Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default OrderModal;
