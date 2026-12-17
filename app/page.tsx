import { getProducts } from '@/lib/catalog';
import { seasonOf } from '@/lib/store';
import Hero from '@/components/store/Hero';
import StartTags from '@/components/store/StartTags';
import NewRail from '@/components/store/NewRail';
import Catalog from '@/components/store/Catalog';
import ShopSection from '@/components/store/ShopSection';
import Faq from '@/components/store/Faq';

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <Hero products={products} season={seasonOf()} />
      <StartTags products={products} />
      {products.length > 2 && <NewRail products={products.slice(0, 8)} />}
      <Catalog products={products} />
      <ShopSection />
      <Faq />
    </>
  );
}
