import CartPanel from '@/components/store/CartPanel';

export const metadata = { title: 'Корзина · Kids City', robots: { index: false } };

export default function CartPage() {
  return (
    <div className="kc kc-page">
      <div className="kc-w" style={{ maxWidth: 760 }}>
        <div className="kc-box" style={{ padding: 0 }}>
          <CartPanel page />
        </div>
      </div>
    </div>
  );
}
