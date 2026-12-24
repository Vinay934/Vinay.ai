import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export default function AdminPage() { return <section className="site-wrap min-h-[70vh] py-10"><span className="eyebrow">VKR Foods workspace</span><h1 className="mt-2 font-serif text-4xl">Admin dashboard</h1><p className="mt-2 text-sm text-muted">Manage products, incoming orders and gifting requests.</p><div className="mt-7"><AdminDashboard/></div></section>; }


