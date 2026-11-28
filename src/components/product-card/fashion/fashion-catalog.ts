export type FashionCategoryId = "coats" | "shirts" | "accessories" | "exclusive";
export interface FashionProduct {
  id: string; name: string; category: FashionCategoryId; price: number;
  column: number; color: string; swatch: string; description: string;
  sizes: string[]; unavailable: string[]; model?: boolean;
}
export const fashionProducts: FashionProduct[] = [
  { id: "alof-blazer", name: "Alof Tailored Stretch Blazer", category: "coats", price: 865, column: 0, color: "Camel khaki", swatch: "#b89561", description: "A considered silhouette with a little room to move. Notched lapels, a two-button closure, and flap pockets bring quiet structure to everyday tailoring.", sizes: ["44", "46", "48", "50", "52"], unavailable: ["44", "52"], model: true },
  { id: "utility-jacket", name: "Hooded Utility Jacket", category: "coats", price: 640, column: 1, color: "Ink black", swatch: "#25262b", description: "Clean technical construction meets generous utility pockets. A relaxed, hooded layer made for the rhythm of everyday life.", sizes: ["44", "46", "48", "50", "52"], unavailable: ["52"] },
  { id: "wool-jacket", name: "Textured Wool Zip Jacket", category: "coats", price: 720, column: 2, color: "Charcoal", swatch: "#575955", description: "Tactile wool, a neat collar, and an understated zip closure. A soft architectural layer for cooler days.", sizes: ["44", "46", "48", "50", "52"], unavailable: [] },
  { id: "studio-shirt", name: "Studio Cotton Shirt", category: "shirts", price: 245, column: 3, color: "Ivory", swatch: "#e5e1d8", description: "A crisp collared shirt with an easy fit and a clean finish. Quietly versatile, worn on its own or beneath your favorite tailoring.", sizes: ["S", "M", "L", "XL"], unavailable: ["XL"] },
  { id: "plaid-hat", name: "Plaid Bucket Hat", category: "accessories", price: 80, column: 4, color: "Plum check", swatch: "#62505e", description: "A softly structured bucket hat in an understated plaid. An unexpected finishing touch, with an easy all-day shape.", sizes: ["One size"], unavailable: [] },
];
export const fashionCategories = [
  { id: "exclusive", name: "Exclusive" },
  { id: "coats", name: "Coats & Jackets" },
  { id: "shirts", name: "Shirts & Tops" },
  { id: "accessories", name: "Accessories" },
] as const;
export function collectionHref(category: FashionCategoryId = "coats") { return `/product-card/v7?category=${category}`; }
export function fashionHref(product: FashionProduct) { return `/product-card/v7/${product.id}`; }
export function fashionPrice(value: number) { return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value); }
