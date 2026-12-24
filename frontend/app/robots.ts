import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: "https://vkrfoods.in/sitemap.xml", host: "https://vkrfoods.in" };
}
