"use client";

import { useState } from "react";
import { MessageCircle, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { money } from "@/lib/api";
import { useStore } from "@/components/store-provider";

export function ProductActions({ product }: { product: Product }) {
  const [variant, setVariant] = useState(Object.keys(product.variants).includes("500g") ? "500g" : Object.keys(product.variants)[0]);
  const { add } = useStore();
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const message = encodeURIComponent(`Hello VKR Foods, I would like to order ${product.name} (${variant}) for ${money(product.variants[variant])}.`);
  return <div><label htmlFor="pack" className="mb-2 block text-xs font-bold">Choose a pack size</label><div className="flex gap-3"><select id="pack" value={variant} onChange={(e) => setVariant(e.target.value)} className="field flex-1">{Object.entries(product.variants).map(([size, price]) => <option key={size} value={size}>{size} - {money(price)}</option>)}</select><button className="btn-primary px-5" disabled={!product.stock} onClick={() => add(product, variant)}><ShoppingBag size={16}/> Add to bag</button></div><a href={`https://wa.me/${whatsapp}?text=${message}`} target="_blank" rel="noreferrer" className="btn-outline mt-3 w-full"><MessageCircle size={16}/> Order via WhatsApp</a><p className="mt-2 text-center text-[10px] text-muted">Secure UPI, card and net-banking checkout is available when Razorpay keys are configured.</p></div>;
}


