"use client";

import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";

export function Header() {
  const { count, openCart } = useStore();
  const [menu, setMenu] = useState(false);
  return <>
    <div className="bg-cocoa px-4 py-2 text-center text-[10px] font-semibold tracking-[.16em] text-cream sm:text-xs">MADE FRESH IN SMALL BATCHES <span className="mx-2 text-gold"> - </span> DELIVERY ACROSS INDIA</div>
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/95 backdrop-blur-xl"><div className="site-wrap flex h-[76px] items-center justify-between gap-4">
      <Link href="/" className="flex items-center gap-2.5"><span className="grid h-11 w-11 place-items-center rounded-full bg-sage font-serif text-xl font-bold text-white">V</span><span className="font-serif text-[21px] font-bold leading-none">VKR Foods<small className="mt-1.5 block font-sans text-[9px] font-semibold tracking-[.23em] text-muted">MADE WITH CARE</small></span></Link>
      <nav className={`${menu ? "flex" : "hidden"} absolute left-0 right-0 top-[76px] flex-col gap-5 border-b border-line bg-cream px-6 py-6 text-sm text-cocoa shadow-lg md:static md:flex md:flex-row md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}><Link onClick={() => setMenu(false)} href="/">Home</Link><Link onClick={() => setMenu(false)} href="/shop">Shop all</Link><Link onClick={() => setMenu(false)} href="/gifting">Gifting</Link><Link onClick={() => setMenu(false)} href="/#story">Our story</Link></nav>
      <div className="flex items-center gap-2"><Link className="btn-primary hidden px-5 py-3 sm:inline-flex" href="/shop">Explore menu <span> - </span></Link><button className="icon-btn relative" onClick={openCart} aria-label={`Shopping bag with ${count} items`}><ShoppingBag size={20}/>{count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] text-white">{count}</span>}</button><button onClick={() => setMenu(!menu)} aria-label="Toggle menu" className="icon-btn md:hidden">{menu ? <X/> : <Menu/>}</button></div>
    </div></header>
  </>;
}


