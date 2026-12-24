"use client";

import Link from "next/link";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { money } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/store-provider";

export function ProductCard({ product }: { product: Product }) {
  const sizes = Object.keys(product.variants);
  const [size, setSize] = useState(sizes.includes("500g") ? "500g" : sizes[0]);
  const { add } = useStore();
  return <article className="group overflow-hidden rounded-2xl border border-line bg-paper transition duration-300 hover:-translate-y-1 hover:shadow-warm"><Link href={`/products/${product.slug}`} className="relative block aspect-[1.12] overflow-hidden bg-soft"><img src={product.image_url} alt={product.alt_text} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/><span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-sage">{product.category}</span><span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-paper text-cocoa"><ArrowUpRight size={17}/></span></Link><div className="p-4 sm:p-5"><div className="mb-1 flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-[.14em] text-gold-dark">{product.sweetener === "organic-jaggery" ? "Jaggery sweetened" : product.sweetener === "date-sweetened" ? "No refined sugar" : "Handmade with care"}</span><span className="text-[10px] text-muted">{product.stock > 0 ? "Made fresh" : "Sold out"}</span></div><Link href={`/products/${product.slug}`}><h3 className="min-h-12 font-serif text-lg leading-snug sm:text-xl">{product.name}</h3></Link><p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-muted">{product.highlights.join("  -  ")}</p><div className="mt-3 flex items-center gap-2"><select aria-label={`Pack size for ${product.name}`} value={size} onChange={(e) => setSize(e.target.value)} className="field min-w-0 flex-1 py-2 text-xs">{sizes.map((s) => <option key={s}>{s}</option>)}</select><b className="whitespace-nowrap font-serif text-lg">{money(product.variants[size] || 0)}</b></div><button className="btn-primary mt-3 w-full" disabled={!product.stock} onClick={() => add(product, size)}><ShoppingBag size={15}/> Add to bag</button></div></article>;
}


