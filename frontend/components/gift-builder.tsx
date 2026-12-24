"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, Send } from "lucide-react";
import type { Product } from "@/lib/types";
import { apiUrl, money } from "@/lib/api";

export function GiftBuilder({ products }: { products: Product[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const count = Object.values(picked).reduce((sum, n) => sum + n, 0);
  const estimate = useMemo(() => products.reduce((sum, p) => sum + (picked[p.id] || 0) * (p.variants["250g"] || 0), 0), [products, picked]);
  function change(id: number, amount: number) {
    setPicked((old) => {
      const current = old[id] || 0;
      if (amount > 0 && count >= 6) return old;
      const next = current + amount;
      return { ...old, [id]: Math.max(0, next) };
    });
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const data = new FormData(event.currentTarget);
    const items = products.filter((p) => picked[p.id]).map((p) => ({ product_id: p.id, name: p.name, quantity: picked[p.id] }));
    const payload = { name: String(data.get("name")), phone: String(data.get("phone")), email: String(data.get("email") || "") || null, occasion: String(data.get("occasion")), quantity: 1, details: `${String(data.get("details") || "")} | hamper contents: ${items.map((i) => `${i.quantity} x ${i.name}`).join(", ")}`, items };
    try {
      const response = await fetch(apiUrl("/api/inquiries/"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) { const error = await response.json(); throw new Error(error.detail || "Unable to send your enquiry"); }
      const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
      const text = encodeURIComponent(`Hello VKR Foods, please help me with a gift hamper.\n${payload.details}\nName: ${payload.name}\nPhone: ${payload.phone}\nOccasion: ${payload.occasion}\nEstimated starting total: ${money(estimate)}`);
      window.open(`https://wa.me/${wa}?text=${text}`, "_blank", "noopener,noreferrer");
      setMessage("Your enquiry is saved. WhatsApp opened so we can confirm the hamper details.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <div className="grid items-start gap-7 lg:grid-cols-[1fr_350px]"><div><div className="mb-5 flex items-center justify-between"><div><h2 className="font-serif text-2xl">Choose 4 to 6 treats</h2><p className="mt-1 text-xs text-muted">Add a mix of favourites to your box.</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${count >= 4 && count <= 6 ? "bg-[#EDF0E5] text-sage" : "bg-soft text-gold-dark"}`}>{count} / 6 selected</span></div><div className="grid gap-3 sm:grid-cols-2">{products.map((p) => <article key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3"><img className="h-16 w-16 rounded-lg object-cover" src={p.image_url} alt={p.alt_text}/><div className="min-w-0 flex-1"><h3 className="line-clamp-1 font-serif text-base">{p.name}</h3><p className="mt-1 text-[10px] text-muted">from {money(p.variants["250g"] || 0)}</p></div><div className="flex items-center gap-1.5"><button className="qty-btn" disabled={!picked[p.id]} onClick={() => change(p.id, -1)} aria-label="Remove one"><Minus size={12}/></button><span className="w-4 text-center text-xs">{picked[p.id] || 0}</span><button className="qty-btn" disabled={count >= 6} onClick={() => change(p.id, 1)} aria-label="Add one"><Plus size={12}/></button></div></article>)}</div></div><aside className="sticky top-28 rounded-2xl border border-line bg-paper p-5 shadow-warm"><span className="eyebrow">Your custom box</span><h2 className="mt-2 font-serif text-2xl">A gift, just for them.</h2>{count ? <ul className="my-4 grid gap-2 border-y border-line py-4 text-xs">{products.filter((p) => picked[p.id]).map((p) => <li key={p.id} className="flex justify-between gap-2"><span>{picked[p.id]}  -  {p.name}</span><b>{money((p.variants["250g"] || 0) * picked[p.id])}</b></li>)}</ul> : <p className="my-5 text-sm text-muted">Your chosen treats will appear here. Pick between 4 and 6.</p>}<div className="mb-4 flex justify-between text-sm font-bold"><span>Estimated starting total</span><span>{money(estimate)}</span></div><p className="mb-4 text-[10px] leading-4 text-muted">Estimate uses 250g packs. We will confirm final sizes, hamper packaging, shipping and pricing with you.</p><form onSubmit={submit} className="grid gap-2.5"><input className="field text-sm" name="name" required minLength={2} placeholder="Your name"/><input className="field text-sm" name="phone" required minLength={8} placeholder="Phone / WhatsApp"/><input className="field text-sm" name="email" type="email" placeholder="Email (optional)"/><select className="field text-sm" name="occasion"><option>Festival</option><option>Wedding</option><option>Corporate gifting</option><option>Family celebration</option></select><textarea className="field min-h-20 text-sm" name="details" placeholder="Date, budget or a note for us"/><button className="btn-primary w-full" disabled={busy || count < 4 || count > 6}>{busy ? "Sending..." : <><Send size={14}/> Send hamper enquiry</>}</button></form>{message && <p role="status" className="mt-3 flex gap-2 text-xs text-sage"><Check size={14}/>{message}</p>}</aside></div>;
}


