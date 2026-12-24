import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check, Leaf, PackageCheck, ShieldCheck } from "lucide-react";
import { getProduct, listProducts, money } from "@/lib/api";
import { ProductActions } from "@/components/product-actions";
import { ProductGallery } from "@/components/product-gallery";

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await listProducts()).map((product) => ({ slug: product.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product ? { title: product.name, description: product.description, openGraph: { images: [product.image_url] } } : { title: "Treat not found" };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const startPrice = Math.min(...Object.values(product.variants));
  return <div className="site-wrap py-7 sm:py-10">
    <nav className="mb-5 text-xs text-muted"><Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / {product.name}</nav>
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14"><ProductGallery product={product}/><div className="py-1 sm:py-5">
      <span className="eyebrow">{product.category}</span><h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
      <p className="mt-5 text-sm leading-7 text-muted">{product.description}</p>
      <div className="my-5 flex items-baseline gap-2"><span className="font-serif text-3xl font-bold">{money(startPrice)}</span><span className="text-xs text-muted">starting price</span></div>
      <ProductActions product={product}/>
      <div className="mt-7 grid grid-cols-3 gap-2">{[{icon:Leaf,label:"Thoughtful ingredients"},{icon:PackageCheck,label:"Small batch made"},{icon:ShieldCheck,label:"Carefully packed"}].map(({icon:Icon,label})=><div key={label} className="rounded-xl bg-[#EDF0E5] p-3 text-center"><Icon size={17} className="mx-auto mb-2 text-sage"/><span className="text-[10px] leading-tight">{label}</span></div>)}</div>
      <div className="mt-7 border-t border-line pt-5"><h2 className="font-serif text-xl">Ingredients</h2><p className="mt-2 text-sm leading-6 text-muted">{product.ingredients.join(", ")}</p><h2 className="mt-5 font-serif text-xl">A little goodness</h2><ul className="mt-2 grid gap-2 text-sm text-muted">{product.highlights.map((x)=><li key={x} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-sage"/>{x}</li>)}</ul><h2 className="mt-5 font-serif text-xl">Storage & freshness</h2><p className="mt-2 text-sm leading-6 text-muted">{product.shelf_life} Store in an airtight container in a cool, dry place. Please check the ingredient list for allergens before ordering.</p><p className="mt-3 text-xs text-muted">Nutritional values and product-specific shelf-life details should be confirmed on the package label.</p></div>
    </div></div>
  </div>;
}
