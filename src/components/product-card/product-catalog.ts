export interface CatalogProduct {
  id: string;
  kind: "shoe" | "furniture";
  shoeCategory?: ShoeCategoryId;
  title: string;
  brand: string;
  description: string;
  image: { src: string; alt: string };
  price: string;
  initialFavorite: boolean;
  badge?: string;
  material?: string;
  discount?: string;
  originalPrice?: string;
  dimensionW?: string;
  dimensionH?: string;
  dimensionD?: string;
  rating?: string;
  color: { name: string; value: string };
  sizes?: number[];
  features: string[];
  care: string;
}

export type ShoeCategoryId = "performance" | "everyday" | "street";

export const shoeCategories: { id: ShoeCategoryId; title: string; description: string; image: string }[] = [
  { id: "performance", title: "Performance", description: "Built for movement", image: "/product-card-running-shoes.jpg" },
  { id: "everyday", title: "Everyday", description: "Easy from day to day", image: "/product-card-white-shoes.jpg" },
  { id: "street", title: "Street", description: "A little more color", image: "/product-card-red-shoes.jpg" },
];

export const shoeProducts: CatalogProduct[] = [
  { id: "running", kind: "shoe", shoeCategory: "performance", title: "Nike Running Shoes", brand: "NIKE", image: { src: "/product-card-running-shoes.jpg", alt: "Black Nike running shoe" }, price: "$59.99", originalPrice: "$79.99", badge: "Trending", description: "Lightweight, durable, and built for peak performance every step of the way.", initialFavorite: true, color: { name: "Black / White", value: "#252525" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Breathable mesh upper", "Lightweight everyday cushioning", "Rubber outsole for daily wear"], care: "Brush off dry dirt, then clean gently with a damp cloth. Air dry away from direct heat." },
  { id: "sport", kind: "shoe", shoeCategory: "street", title: "Nike Sport Shoes", brand: "NIKE", image: { src: "/product-card-red-shoes.jpg", alt: "Red Nike sport shoe" }, price: "$89.99", badge: "Popular", description: "A bold everyday runner with lightweight cushioning and a breathable upper.", initialFavorite: false, color: { name: "Red / White", value: "#c7453b" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Lightweight upper", "Soft underfoot cushioning", "Everyday athletic silhouette"], care: "Spot clean with a soft cloth and mild soap. Remove the laces before cleaning and allow to air dry." },
  { id: "everyday", kind: "shoe", shoeCategory: "everyday", title: "Everyday Sneakers", brand: "ESSENTIALS", image: { src: "/product-card-white-shoes.jpg", alt: "White everyday sneakers" }, price: "$74.99", originalPrice: "$94.99", badge: "Popular", description: "Clean lines and comfortable support for wherever the day takes you.", initialFavorite: false, color: { name: "Cloud White", value: "#f0eee8" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Clean low-top profile", "Padded collar for comfort", "Versatile everyday styling"], care: "Wipe with a soft damp cloth. Avoid machine washing or soaking, and air dry naturally." },
  { id: "trail", kind: "shoe", shoeCategory: "performance", title: "Trail Runner", brand: "STRIDE", image: { src: "/stride-trail-runner.png", alt: "Sage green trail running shoe" }, price: "$112.00", badge: "New", description: "Grippy underfoot and light above it, ready for the long way around.", initialFavorite: false, color: { name: "Sage green", value: "#8b9a7d" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Textured mesh upper", "Trail-ready tread", "Cushioned everyday support"], care: "Brush away dirt after each wear and wipe the upper with a damp cloth. Air dry away from heat." },
  { id: "blue-lowtop", kind: "shoe", shoeCategory: "street", title: "Blue Low-Top", brand: "STRIDE", image: { src: "/stride-blue-lowtop.png", alt: "Cobalt blue leather low-top sneaker" }, price: "$96.00", badge: "New", description: "A clean leather silhouette with a bright blue point of view.", initialFavorite: false, color: { name: "Cobalt blue", value: "#315ca7" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Smooth leather upper", "Clean white sole", "Padded low-top collar"], care: "Wipe leather with a soft damp cloth. Keep away from prolonged moisture and direct heat." },
  { id: "taupe-suede", kind: "shoe", shoeCategory: "everyday", title: "Suede Everyday", brand: "STRIDE", image: { src: "/stride-taupe-suede.png", alt: "Taupe suede everyday sneaker" }, price: "$104.00", badge: "New", description: "Soft texture and an easy shape for the days with no set plan.", initialFavorite: false, color: { name: "Warm taupe", value: "#b19e8d" }, sizes: [6, 7, 8, 9, 10, 11], features: ["Soft suede upper", "Comfortable everyday fit", "Cream rubber sole"], care: "Use a suede brush when dry. Protect from rain and avoid soaking or machine washing." },
];

export const furnitureProducts: CatalogProduct[] = [
  { id: "merano", kind: "furniture", title: "Merano Chair", brand: "TON", image: { src: "/product-card-chair.jpg", alt: "Wooden folding chair with a black canvas seat" }, material: "Oak", discount: "- 50%", originalPrice: "$399", price: "$199", dimensionW: "58", dimensionH: "79", dimensionD: "60", rating: "4.9", description: "Warm wood, a clean silhouette, and a comfortable place to pause. An easy addition to your everyday space.", initialFavorite: false, color: { name: "Natural oak / Black canvas", value: "#bc956d" }, features: ["Natural wood finish", "Black canvas seat and back", "Lightweight folding profile"], care: "Dust with a soft dry cloth. Wipe spills immediately and keep the wood away from prolonged moisture." },
  { id: "lounge", kind: "furniture", title: "Lounge Chair", brand: "FORM", image: { src: "/product-card-lounge-chair.jpg", alt: "Grey upholstered chair with wooden legs" }, material: "Linen", discount: "- 25%", originalPrice: "$440", price: "$330", dimensionW: "62", dimensionH: "86", dimensionD: "65", rating: "4.8", description: "Soft texture meets a beautifully simple frame. A quiet favourite for a reading corner or a welcoming table.", initialFavorite: false, color: { name: "Grey linen / Natural wood", value: "#a6a29a" }, features: ["Textured grey upholstery", "Natural wooden legs", "Supportive curved back"], care: "Vacuum upholstery using a soft brush attachment. Blot spills gently; do not rub or use harsh cleaners." },
  { id: "accent", kind: "furniture", title: "Accent Chair", brand: "STUDIO", image: { src: "/product-card-accent-chair.jpg", alt: "White tufted accent chair" }, material: "Velvet", discount: "- 30%", originalPrice: "$350", price: "$245", dimensionW: "68", dimensionH: "82", dimensionD: "64", rating: "4.7", description: "A sculpted shape with a softer side. Tufted details and an ivory finish bring a little character to any room.", initialFavorite: true, color: { name: "Ivory velvet", value: "#e4e0cf" }, features: ["Tufted upholstered back", "Soft ivory finish", "Classic accent silhouette"], care: "Use a soft upholstery brush and vacuum regularly. For spills, blot with a clean absorbent cloth." },
];

export function productHref(product: CatalogProduct) {
  return `/product-card/${product.kind === "shoe" ? "v1" : "v2"}/${product.id}`;
}

// Pixel bounds of the furniture silhouette, excluding the background and floor shadow.
export const furniturePhotoBounds: Record<string, { width: number; height: number; left: number; top: number; right: number; bottom: number }> = {
  merano: { width: 940, height: 1410, left: 244, top: 329, right: 637, bottom: 990 },
  lounge: { width: 940, height: 1175, left: 190, top: 114, right: 758, bottom: 1088 },
  accent: { width: 940, height: 1412, left: 239, top: 619, right: 716, bottom: 1208 },
};

export function productKey(product: CatalogProduct) {
  return `${product.kind}:${product.id}`;
}
