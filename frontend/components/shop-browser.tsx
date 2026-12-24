"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

const categories = ["All treats", "Millet Laddus", "Dry-Fruit & Seed Laddus", "Traditional Indian Sweets", "Homemade & Kunafa Chocolates"];
export function ShopBrowser({ products, initialCategory }: { products: Product[]; initialCategory?: string }) {
  const [category, setCategory] = useState(initialCategory || "All treats");
  const [sweetener, setSweetener] = useState("all");
  const [maxPrice, setMaxPrice] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => products.filter((p) => {
    const categoryMatch = category === "All treats" || p.category === category;
    const sugarMatch = sweetener === "all" || p.sweetener === sweetener;
    const priceMatch = maxPrice === "all" || Object.values(p.variants).some((price) => price <= Number(maxPrice));
    const searchMatch = !search || `${p.name} ${p.category} ${p.ingredients.join(" ")}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && sugarMatch && priceMatch && searchMatch;
  }), [products, category, sweetener, maxPrice, search]);
  return <><div className="mb-6 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${category === item ? "border-sage bg-sage text-white" : "border-line bg-paper text-cocoa hover:border-sage"}`}>{item}</button>)}</div><div className="mb-7 grid gap-3 rounded-2xl border border-line bg-paper p-4 md:grid-cols-[1fr_220px_180px]"><label className="relative"><Search size={16} className="absolute left-3 top-3 text-muted"/><input value={search} onChange={(e) => setSearch(e.target.value)} className="field pl-9" placeholder="Search treats or ingredients"/></label><select aria-label="Filter sweetener" value={sweetener} onChange={(e) => setSweetener(e.target.value)} className="field"><option value="all">Any sweetener</option><option value="organic-jaggery">Organic jaggery</option><option value="date-sweetened">Date sweetened / no refined sugar</option><option value="classic">Classic</option></select><select aria-label="Maximum pack price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="field"><option value="all">Any price</option><option value="500">Up to INR 500</option><option value="1000">Up to INR 1,000</option><option value="1500">Up to INR 1,500</option></select></div><div className="mb-4 flex items-center gap-2 text-xs text-muted"><SlidersHorizontal size={14}/>{filtered.length} treats to explore</div>{filtered.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{filtered.map((p, i) => <Reveal key={p.id} delay={(i % 4) * .04}><ProductCard product={p}/></Reveal>)}</div> : <div className="rounded-2xl border border-dashed border-line bg-paper p-12 text-center"><p className="font-serif text-2xl">No treats found just yet</p><p className="mt-2 text-sm text-muted">Try another category or clear a filter.</p><button className="mt-5 text-sm font-bold text-gold-dark" onClick={() => { setCategory("All treats"); setSweetener("all"); setMaxPrice("all"); setSearch(""); }}>Clear filters</button></div>}</>;
}


