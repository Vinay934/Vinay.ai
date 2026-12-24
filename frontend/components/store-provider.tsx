"use client";

import { createContext, FormEvent, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import type { CartItem, Product } from "@/lib/types";
import { apiUrl, money } from "@/lib/api";

type StoreContextValue = {
  add: (product: Product, variant: string) => void;
  cart: CartItem[];
  openCart: () => void;
  count: number;
};
const StoreContext = createContext<StoreContextValue | null>(null);
type CheckoutDetails = { name: string; email: string; phone: string; address: string };

declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void }; } }

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("vkr-cart") || "[]")); } catch { setCart([]); }
  }, []);
  useEffect(() => { localStorage.setItem("vkr-cart", JSON.stringify(cart)); }, [cart]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + (item.product.variants[item.variant] || 0) * item.quantity, 0);
  const context = useMemo(() => ({
    cart, count, openCart: () => setDrawer(true),
    add: (product: Product, variant: string) => {
      setCart((old) => {
        const found = old.find((i) => i.product.id === product.id && i.variant === variant);
        return found ? old.map((i) => i === found ? { ...i, quantity: Math.min(50, i.quantity + 1) } : i)
          : [...old, { product, variant, quantity: 1 }];
      });
      setNotice(`${product.name} added to your bag`);
      setTimeout(() => setNotice(""), 2400);
    },
  }), [cart, count]);

  function update(id: number, variant: string, amount: number) {
    setCart((old) => old.map((i) => i.product.id === id && i.variant === variant ? { ...i, quantity: i.quantity + amount } : i).filter((i) => i.quantity > 0));
  }

  function whatsappOrder() {
    const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
    const body = cart.map((i) => `${i.product.name} (${i.variant}) x ${i.quantity}`).join("\n");
    const message = `Hello VKR Foods, I would like to order:\n${body}\nSubtotal: ${money(total)}`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setNotice("");
    const data = new FormData(event.currentTarget);
    const details: CheckoutDetails = { name: String(data.get("name")), email: String(data.get("email")), phone: String(data.get("phone")), address: String(data.get("address")) };
    try {
      const created = await fetch(apiUrl("/api/orders/"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...details, items: cart.map((i) => ({ product_id: i.product.id, variant: i.variant, quantity: i.quantity })) }) });
      const order = await created.json();
      if (!created.ok) throw new Error(order.detail || "Could not create your order");
      const paymentRes = await fetch(apiUrl(`/api/orders/${order.reference}/razorpay`), { method: "POST" });
      const payment = await paymentRes.json();
      if (!paymentRes.ok) throw new Error(payment.detail || "Online payment is unavailable. Please order via WhatsApp.");
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script"); script.src = "https://checkout.razorpay.com/v1/checkout.js"; script.onload = () => resolve(); script.onerror = () => reject(new Error("Could not load secure checkout")); document.body.appendChild(script);
        });
      }
      const RazorpayCheckout = window.Razorpay;
      if (!RazorpayCheckout) throw new Error("Secure checkout could not be initialized");
      const gateway = new RazorpayCheckout({ key: payment.key_id, amount: payment.amount, currency: payment.currency, name: "VKR Foods", description: `Order ${order.reference}`, order_id: payment.razorpay_order_id, prefill: { name: details.name, email: details.email, contact: details.phone }, theme: { color: "#D97706" }, handler: async (response: Record<string, string>) => {
        const verified = await fetch(apiUrl(`/api/orders/${order.reference}/verify`), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(response) });
        if (!verified.ok) { setNotice("Payment needs verification. Please contact VKR Foods with your order reference."); return; }
        setCart([]); setCheckout(false); setDrawer(false); setNotice(`Payment complete. Your order reference is ${order.reference}.`);
      } });
      gateway.open();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  return <StoreContext.Provider value={context}>{children}
    {notice && <div className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm text-white shadow-xl"><Check size={16}/>{notice}</div>}
    {drawer && <div className="fixed inset-0 z-[60] bg-cocoa/45" onClick={() => { setDrawer(false); setCheckout(false); }}>
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line pb-4"><div><p className="eyebrow">VKR Foods</p><h2 className="font-serif text-2xl">Your treat box <span className="font-sans text-sm text-muted">({count})</span></h2></div><button className="icon-btn" onClick={() => { setDrawer(false); setCheckout(false); }} aria-label="Close cart"><X/></button></div>
        {!checkout ? <><div className="flex-1 overflow-auto py-4">{cart.length === 0 ? <div className="py-20 text-center text-muted"><ShoppingBag className="mx-auto mb-4"/><p>Your bag is waiting for something lovely.</p></div> : cart.map((item) => <div key={`${item.product.id}-${item.variant}`} className="flex gap-4 border-b border-line py-4"><img src={item.product.image_url} alt={item.product.alt_text} className="h-20 w-20 rounded-xl object-cover"/><div className="min-w-0 flex-1"><h3 className="font-serif text-lg leading-tight">{item.product.name}</h3><p className="mt-1 text-xs text-muted">{item.variant}  -  {money(item.product.variants[item.variant])}</p><div className="mt-3 flex items-center gap-3"><button className="qty-btn" onClick={() => update(item.product.id, item.variant, -1)} aria-label="Decrease quantity"><Minus size={13}/></button><span className="text-sm">{item.quantity}</span><button className="qty-btn" onClick={() => update(item.product.id, item.variant, 1)} aria-label="Increase quantity"><Plus size={13}/></button><button className="ml-auto text-muted hover:text-red-700" onClick={() => update(item.product.id, item.variant, -item.quantity)} aria-label="Remove item"><Trash2 size={15}/></button></div></div><b className="text-sm">{money(item.product.variants[item.variant] * item.quantity)}</b></div>)}</div><div className="border-t border-line pt-4"><div className="mb-3 flex justify-between font-semibold"><span>Subtotal</span><span>{money(total)}</span></div><p className="mb-4 text-xs text-muted">Shipping is calculated after we confirm your delivery pin code.</p><button className="btn-primary w-full" disabled={!cart.length} onClick={() => setCheckout(true)}>Continue to checkout</button><button className="btn-outline mt-2 w-full" disabled={!cart.length} onClick={whatsappOrder}>Order via WhatsApp</button></div></> : <form onSubmit={pay} className="flex-1 overflow-auto py-5"><button type="button" className="mb-5 text-sm text-sage" onClick={() => setCheckout(false)}> -  Back to your bag</button><h3 className="mb-4 font-serif text-2xl">Delivery details</h3><div className="grid gap-3"><input name="name" required minLength={2} placeholder="Full name" className="field"/><input name="email" required type="email" placeholder="Email address" className="field"/><input name="phone" required minLength={8} placeholder="Phone number" className="field"/><textarea name="address" required minLength={10} placeholder="Full delivery address and pin code" className="field min-h-28"/></div><div className="my-5 flex justify-between font-semibold"><span>Total</span><span>{money(total)}</span></div><button className="btn-primary w-full" disabled={busy}>{busy ? "Preparing secure checkout..." : `Pay ${money(total)} securely`}</button><button type="button" className="btn-outline mt-2 w-full" onClick={whatsappOrder}>Prefer WhatsApp? Order directly</button><p className="mt-3 text-center text-xs text-muted">UPI, cards and net banking via Razorpay</p></form>}
      </aside>
    </div>}
  </StoreContext.Provider>;
}


