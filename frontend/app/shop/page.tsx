import type { Metadata } from "next";
import { listProducts } from "@/lib/api";
import { ShopBrowser } from "@/components/shop-browser";

export const metadata: Metadata = { title: "Shop All Treats", description: "Explore the full VKR Foods menu of homemade millet laddus, Indian sweets and handcrafted chocolates." };
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const products = await listProducts();
  const params = await searchParams;
  return <><section className="bg-soft py-12 sm:py-16"><div className="site-wrap"><span className="eyebrow">Made fresh for you</span><h1 className="mt-2 font-serif text-4xl sm:text-5xl">Shop all the good things</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted">Little-batch treats, ready to find a place at your table.</p></div></section><section className="site-wrap py-8 sm:py-12"><ShopBrowser products={products} initialCategory={params.category}/></section></>;
}


