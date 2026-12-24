import type { Product } from "@/lib/types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export const apiUrl = (path: string) => `${API}${path}`;

export async function listProducts(params: Record<string, string> = {}): Promise<Product[]> {
  const query = new URLSearchParams(params);
  try {
    const res = await fetch(apiUrl(`/api/products/${query.size ? `?${query}` : ""}`), {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(apiUrl(`/api/products/${slug}`), { next: { revalidate: 60 } });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}

export const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);


