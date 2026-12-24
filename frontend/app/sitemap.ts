import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://vkrfoods.in";
  const products = await listProducts();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, changeFrequency: "daily", priority: .9 },
    { url: `${base}/gifting`, changeFrequency: "monthly", priority: .7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: .5 },
    ...products.map((product) => ({ url: `${base}/products/${product.slug}`, changeFrequency: "weekly" as const, priority: .8 })),
  ];
}
