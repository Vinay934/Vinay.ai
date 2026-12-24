"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";

export function ProductGallery({ product }: { product: Product }) {
  const images = product.image_gallery?.length ? product.image_gallery : [product.image_url];
  const [active, setActive] = useState(images[0]);
  return <div>
    <div className="overflow-hidden rounded-2xl bg-soft"><img src={active.replace("w=900", "w=1800")} alt={product.alt_text} className="aspect-square w-full cursor-zoom-in object-cover transition duration-500 hover:scale-[1.04]"/></div>
    {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{images.map((src, index) => <button key={`${src}-${index}`} onClick={() => setActive(src)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${src === active ? "border-gold" : "border-transparent"}`} aria-label={`Show product image ${index + 1}`}><img src={src} alt={`${product.name}, view ${index + 1}`} className="h-full w-full object-cover"/></button>)}</div>}
  </div>;
}
