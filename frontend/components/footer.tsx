import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";

export function Footer() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return <footer className="bg-cocoa text-cream"><div className="site-wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4"><div><Link href="/" className="font-serif text-2xl font-bold">VKR Foods</Link><p className="mt-4 max-w-xs text-sm leading-7 text-cream/65">Little-batch homemade sweets for everyday joy and the moments worth sharing.</p></div><div><h3 className="footer-title">Explore</h3><div className="grid gap-2 text-sm text-cream/70"><Link href="/shop">Shop all treats</Link><Link href="/gifting">Gifting & hampers</Link><Link href="/#story">Our story</Link></div></div><div><h3 className="footer-title">Care & help</h3><div className="grid gap-2 text-sm text-cream/70"><Link href="/about">Shipping & storage</Link><a href="mailto:hello@vkrfoods.in">hello@vkrfoods.in</a><span>FSSAI details on pack</span></div></div><div><h3 className="footer-title">Say hello</h3><p className="mb-4 text-sm leading-6 text-cream/65">Planning a celebration or have a question? We are happy to help.</p><a className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-4 py-2 text-sm" href={`https://wa.me/${wa}`}><MessageCircle size={16}/> WhatsApp us</a></div></div><div className="border-t border-white/10 py-4 text-center text-xs text-cream/45"> -  {new Date().getFullYear()} VKR Foods. Made with care in India.</div></footer>;
}


