import type { Metadata } from "next";
import { Gift } from "lucide-react";
import { listProducts } from "@/lib/api";
import { GiftBuilder } from "@/components/gift-builder";

export const metadata: Metadata = { title: "Build a Gift Hamper", description: "Make a thoughtful VKR Foods gift box with handmade sweets, millet laddus and chocolates." };
export default async function GiftingPage() {
  const products = await listProducts();
  return <><section className="bg-soft py-12 sm:py-16"><div className="site-wrap"><span className="eyebrow">For all the moments worth sharing</span><h1 className="mt-2 flex items-center gap-3 font-serif text-4xl sm:text-5xl">A little box of happiness <Gift className="text-gold"/></h1><p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Build a custom hamper by choosing four to six treats. We will follow up about presentation, quantities and delivery for your celebration.</p></div></section><section className="site-wrap py-9 sm:py-12"><GiftBuilder products={products}/></section></>;
}


