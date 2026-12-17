import { getProducts } from '@/lib/catalog';
import Hero from '@/components/store/Hero';
import StartTags from '@/components/store/StartTags';
import NewRail from '@/components/store/NewRail';
import Catalog from '@/components/store/Catalog';
import ShopSection from '@/components/store/ShopSection';
import Faq from '@/components/store/Faq';
import Story from '@/components/store/Story';

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <Hero products={products} />
      <StartTags products={products} />
      {products.length > 2 && <NewRail products={products.slice(0, 8)} />}
      <Story />
      <Catalog products={products} />
      <ShopSection />
      <Faq />
    </>
  );
}
