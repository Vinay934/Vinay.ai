export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  ingredients: string[];
  highlights: string[];
  sweetener: "organic-jaggery" | "date-sweetened" | "classic";
  variants: Record<string, number>;
  image_url: string;
  image_gallery: string[];
  alt_text: string;
  shelf_life: string;
  stock: number;
  featured: boolean;
  active: boolean;
};

export type CartItem = { product: Product; variant: string; quantity: number };


