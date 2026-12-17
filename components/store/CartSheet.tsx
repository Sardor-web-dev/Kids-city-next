'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useTranslations } from 'next-intl';
import { useCart } from '@/contexts/CartContext';
import CartPanel from './CartPanel';

export default function CartSheet() {
  const t = useTranslations('Store');
  const { isOpen, closeCart } = useCart();
  return (
    <Dialog.Root open={isOpen} onOpenChange={o => !o && closeCart()}>
      <Dialog.Portal>
        <Dialog.Overlay className="kc-veil" />
        <Dialog.Content className="kc kc-dr" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">{t('cartTitle')}</Dialog.Title>
          <CartPanel onClose={closeCart} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
