"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { apiUrl, money } from "@/lib/api";
import type { Product } from "@/lib/types";

type Order = { id: number; reference: string; customer_name: string; phone: string; total_paise: number; status: string; created_at: string; items: {name:string;variant:string;quantity:number}[] };
type Inquiry = { id: number; name: string; phone: string; occasion: string; quantity: number; details: string; status: string; created_at: string };

export function AdminDashboard() {
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [tab, setTab] = useState("products");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setToken(localStorage.getItem("vkr-admin-token") || ""); }, []);

  async function load(nextToken = token) {
    const headers = { Authorization: `Bearer ${nextToken}` };
    const [p, o, i] = await Promise.all([fetch(apiUrl("/api/products/")), fetch(apiUrl("/api/orders/"), { headers }), fetch(apiUrl("/api/inquiries/"), { headers })]);
    if (o.status === 401 || i.status === 401) { localStorage.removeItem("vkr-admin-token"); setToken(""); throw new Error("Admin session expired. Please sign in again."); }
    setProducts(await p.json()); setOrders(await o.json()); setInquiries(await i.json());
  }
  useEffect(() => { if (token) load().catch((e) => setStatus(e.message)); }, [token]);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setStatus("");
    try {
      const body = new URLSearchParams({ username, password });
      const res = await fetch(apiUrl("/api/auth/token"), { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Sign in failed");
      localStorage.setItem("vkr-admin-token", json.access_token); setToken(json.access_token); setPassword("");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Sign in failed"); }
    finally { setBusy(false); }
  }
  async function patchProduct(id: number, patch: Record<string, unknown>) {
    const res = await fetch(apiUrl(`/api/products/${id}`), { method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(patch) });
    const data = await res.json(); if (!res.ok) throw new Error(data.detail || "Update failed");
    setProducts((old) => old.map((p) => p.id === id ? data : p)); setStatus("Product updated.");
  }
  async function upload(e: ChangeEvent<HTMLInputElement>, product: Product) {
    const file = e.target.files?.[0]; if (!file) return;
    const form = new FormData(); form.set("file", file);
    const res = await fetch(apiUrl("/api/admin/images"), { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
    const data = await res.json(); if (!res.ok) { setStatus(data.detail || "Image upload failed"); return; }
    const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${data.url}`;
    await patchProduct(product.id, { image_url: url, image_gallery: [url] });
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const d = new FormData(e.currentTarget);
    const slug = String(d.get("slug")); const prices = String(d.get("prices")).split(",").map((x) => Number(x.trim()));
    const payload = { name: String(d.get("name")), slug, category: String(d.get("category")), description: String(d.get("description")), ingredients: String(d.get("ingredients")).split(",").map((x) => x.trim()).filter(Boolean), highlights: String(d.get("highlights")).split(",").map((x) => x.trim()).filter(Boolean), sweetener: String(d.get("sweetener")), variants: { "250g": prices[0] || 0, "500g": prices[1] || 0, "1kg": prices[2] || 0 }, image_url: String(d.get("image_url")), alt_text: `${String(d.get("name"))}, handmade by VKR Foods`, shelf_life: String(d.get("shelf_life")), stock: Number(d.get("stock")), featured: false, active: true };
    const res = await fetch(apiUrl("/api/products/"), { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json(); if (!res.ok) { setStatus(JSON.stringify(data.detail)); return; } setProducts((old) => [...old, data]); setStatus("Product created."); (e.target as HTMLFormElement).reset();
  }
  async function updateStatus(id: number, nextStatus: string) {
    const res = await fetch(apiUrl(`/api/orders/${id}/status?status=${encodeURIComponent(nextStatus)}`), { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) { const data = await res.json(); setStatus(data.detail || "Could not update status"); return; }
    setOrders((old) => old.map((o) => o.id === id ? { ...o, status: nextStatus } : o));
  }

  if (!token) return <form onSubmit={login} className="max-w-md rounded-2xl border border-line bg-paper p-6 shadow-warm"><h2 className="font-serif text-2xl">Admin sign in</h2><p className="mb-5 mt-2 text-xs text-muted">Credentials are configured in the backend .env file.</p><div className="grid gap-3"><input className="field" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="Username"/><input className="field" value={password} onChange={(e) => setPassword(e.target.value)} type="password" autoComplete="current-password" placeholder="Password"/></div><button disabled={busy} className="btn-primary mt-4 w-full">{busy ? "Signing in..." : "Sign in"}</button>{status && <p className="mt-3 text-sm text-gold-dark">{status}</p>}</form>;

  return <div><div className="mb-5 flex flex-wrap gap-2">{["products", "orders", "inquiries"].map((name) => <button key={name} onClick={() => setTab(name)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${tab === name ? "bg-sage text-white" : "border border-line bg-paper"}`}>{name} {name === "orders" ? `(${orders.length})` : name === "inquiries" ? `(${inquiries.length})` : `(${products.length})`}</button>)}<button className="ml-auto text-xs text-muted underline" onClick={() => { localStorage.removeItem("vkr-admin-token"); setToken(""); }}>Sign out</button></div>{status && <p className="mb-4 text-sm text-sage">{status}</p>}
    {tab === "products" && <div className="grid gap-5 lg:grid-cols-[1fr_350px]"><div className="grid gap-3">{products.map((p) => <article key={p.id} className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-[72px_1fr_auto] sm:items-center"><img src={p.image_url} alt={p.alt_text} className="h-[72px] w-[72px] rounded-lg object-cover"/><div><h3 className="font-serif text-lg">{p.name}</h3><p className="text-xs text-muted">{p.category}  -  Stock: {p.stock}  -  {Object.entries(p.variants).map(([s,v]) => `${s} ${money(v)}`).join(" / ")}</p><div className="mt-2 flex flex-wrap gap-2"><button className="btn-outline !min-h-8 !px-3 !py-1 !text-[10px]" onClick={() => setSelected(selected === p.id ? null : p.id)}>Edit stock & prices</button><label className="btn-outline !min-h-8 !cursor-pointer !px-3 !py-1 !text-[10px]">Upload image<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => upload(e, p).catch((err) => setStatus(err.message))}/></label></div>{selected === p.id && <div className="mt-3 flex flex-wrap gap-2"><label className="text-[10px]">Stock<input className="field mt-1 w-20 py-1.5 text-xs" type="number" min="0" defaultValue={p.stock} onBlur={(e) => patchProduct(p.id, { stock: Number(e.target.value) }).catch((err) => setStatus(err.message))}/></label>{Object.entries(p.variants).map(([size, value])=><label key={size} className="text-[10px]">{size} INR<input className="field mt-1 w-24 py-1.5 text-xs" type="number" min="1" defaultValue={value} onBlur={(e) => patchProduct(p.id, { variants: { ...p.variants, [size]: Number(e.target.value) } }).catch((err) => setStatus(err.message))}/></label>)}</div>}</div><span className={`rounded-full px-3 py-1 text-[10px] font-bold ${p.active ? "bg-[#EDF0E5] text-sage" : "bg-soft text-muted"}`}>{p.active ? "Active" : "Archived"}</span></article>)}</div><form onSubmit={create} className="h-fit rounded-2xl border border-line bg-paper p-5"><h2 className="mb-4 font-serif text-2xl">Add a product</h2><div className="grid gap-2.5"><input required name="name" className="field text-xs" placeholder="Product name"/><input required name="slug" className="field text-xs" placeholder="url-slug"/><select name="category" className="field text-xs"><option>Millet Laddus</option><option>Dry-Fruit & Seed Laddus</option><option>Traditional Indian Sweets</option><option>Homemade & Kunafa Chocolates</option></select><textarea required name="description" className="field min-h-16 text-xs" placeholder="Description"/><input required name="ingredients" className="field text-xs" placeholder="Ingredients, comma separated"/><input name="highlights" className="field text-xs" placeholder="Highlights, comma separated"/><select name="sweetener" className="field text-xs"><option value="organic-jaggery">Organic jaggery</option><option value="date-sweetened">Date sweetened</option><option value="classic">Classic</option></select><input required name="prices" className="field text-xs" placeholder="Prices: 299, 549, 999"/><input required name="stock" type="number" min="0" className="field text-xs" placeholder="Stock units"/><input name="image_url" className="field text-xs" placeholder="Image URL (or add after)"/><input name="shelf_life" className="field text-xs" placeholder="Shelf life / storage"/><button className="btn-primary mt-1 w-full">Create product</button></div></form></div>}
    {tab === "orders" && <div className="grid gap-3">{orders.length ? orders.map((o)=><article key={o.id} className="rounded-xl border border-line bg-paper p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><b>{o.reference}</b><p className="mt-1 text-xs text-muted">{o.customer_name}  -  {o.phone}  -  {new Date(o.created_at).toLocaleDateString()}</p><p className="mt-2 text-xs">{o.items.map((i)=>`${i.quantity} -  ${i.name} (${i.variant})`).join("; ")}</p></div><div className="flex items-center gap-2"><b>{money(o.total_paise / 100)}</b><select value={o.status} onChange={(e)=>updateStatus(o.id,e.target.value)} className="field w-32 py-2 text-xs">{["pending","paid","processing","shipped","cancelled"].map((s)=><option key={s}>{s}</option>)}</select></div></div></article>) : <p className="rounded-xl bg-paper p-8 text-center text-sm text-muted">No orders yet.</p>}</div>}
    {tab === "inquiries" && <div className="grid gap-3">{inquiries.length ? inquiries.map((i)=><article key={i.id} className="rounded-xl border border-line bg-paper p-4"><div className="flex justify-between gap-3"><div><b>{i.name}  -  {i.occasion}</b><p className="mt-1 text-xs text-muted">{i.phone}  -  quantity {i.quantity}</p><p className="mt-2 text-sm">{i.details}</p></div><span className="text-xs text-sage">{i.status}</span></div></article>) : <p className="rounded-xl bg-paper p-8 text-center text-sm text-muted">No gifting enquiries yet.</p>}</div>}
  </div>;
}


