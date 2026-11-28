export interface PhotoCategory {
  id: string;
  name: string;
  tile: [number, number];
  description?: string;
  offer?: number;
  collections: string[];
}

export const interiorCategories: PhotoCategory[] = [
  { id: "tableware", name: "Tableware", tile: [0, 0], collections: ["Dining tables", "Serveware", "Table essentials"] },
  { id: "doors", name: "Doors", tile: [1, 0], collections: ["Panel doors", "Modern doors", "Handles & hardware"] },
  { id: "furniture", name: "Furniture", tile: [2, 0], collections: ["Lounge chairs", "Sofas", "Occasional seating"] },
  { id: "lighting", name: "Lighting", tile: [0, 1], collections: ["Desk lamps", "Floor lamps", "Pendant lighting"] },
  { id: "accessories", name: "Accessories", tile: [1, 1], collections: ["Sculptural vases", "Decorative objects", "Soft furnishings"] },
  { id: "greenery", name: "Greenery", tile: [2, 1], collections: ["Flower arrangements", "Indoor plants", "Vases & planters"] },
];

export const bakeryCategories: PhotoCategory[] = [
  { id: "cakes", name: "Cakes", tile: [0, 0], description: "Soft, fresh cakes for birthdays, parties, and everyday cravings.", offer: 60, collections: ["Celebration cakes", "Everyday cakes", "Cupcakes"] },
  { id: "pastries", name: "Pastries", tile: [1, 0], description: "Creamy and flaky pastries made fresh every day.", offer: 35, collections: ["Fruit pastries", "Cheesecake slices", "Fresh croissants"] },
  { id: "cookies", name: "Biscuits & Cookies", tile: [2, 0], description: "Crunchy biscuits and cookies, perfect with tea or coffee.", offer: 15, collections: ["Chocolate chip", "Butter biscuits", "Cookie boxes"] },
  { id: "donuts", name: "Donuts", tile: [0, 1], description: "Soft and tasty donuts with classic and chocolate flavors.", offer: 45, collections: ["Glazed donuts", "Chocolate donuts", "Donut assortments"] },
  { id: "breads", name: "Breads & Buns", tile: [1, 1], description: "Freshly baked breads, buns, and rolls for daily use.", offer: 18, collections: ["Artisan loaves", "Baguettes", "Breakfast rolls"] },
  { id: "beverages", name: "Beverages", tile: [2, 1], description: "Refreshing drinks, including fresh fruit juices and coolers.", offer: 12, collections: ["Fruit juices", "Sparkling coolers", "Fresh blends"] },
];
