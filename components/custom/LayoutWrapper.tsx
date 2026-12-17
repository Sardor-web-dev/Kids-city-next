'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import MobileNav from '@/components/store/MobileNav';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inAdmin = pathname.startsWith('/admin');

  if (inAdmin) {
    return <main className="flex min-h-screen flex-col bg-background">{children}</main>;
  }

  return (
    <div className="kc-has-mnav flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
      <MobileNav />
    </div>
  );
}
