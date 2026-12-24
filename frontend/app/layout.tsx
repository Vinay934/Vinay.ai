import type { Metadata } from "next";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://vkrfoods.in"),
  title: { default: "VKR Foods | Homemade Millet Sweets & Treats", template: "%s | VKR Foods" },
  description: "Homemade millet laddus, dry-fruit sweets, traditional Indian treats and handcrafted chocolates. Made fresh in small batches by VKR Foods.",
  openGraph: { title: "VKR Foods | Homemade goodness, crafted with care", description: "A little homemade goodness for the people you love.", siteName: "VKR Foods", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body><StoreProvider><Header/><main>{children}</main><Footer/></StoreProvider></body></html>;
}


