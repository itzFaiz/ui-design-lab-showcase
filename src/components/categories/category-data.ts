export type CategoryStyle = "arches" | "circles" | "tiles";

export interface GroceryCategory {
  id: string;
  name: string;
  count: number;
  color: string;
  crop: [number, number, number, number];
  departments: string[];
}

// Crop coordinates in the atlas's 2048 x 684 reference coordinate space.
export const groceryCategories: GroceryCategory[] = [
  { id: "vegetables", name: "Vegetables", count: 25, color: "#faf0d7", crop: [20, 65, 318, 277], departments: ["Leafy greens", "Root vegetables", "Seasonal vegetables"] },
  { id: "meat-fish", name: "Meat & Fish", count: 19, color: "#e8f4ee", crop: [338, 100, 288, 240], departments: ["Fresh fish", "Poultry", "Butcher's selection"] },
  { id: "bakery", name: "Bakery", count: 17, color: "#fff0db", crop: [646, 47, 251, 291], departments: ["Fresh bread", "Pastries", "Cakes & treats"] },
  { id: "rice", name: "Rice", count: 29, color: "#f9e9ef", crop: [907, 55, 230, 273], departments: ["Basmati rice", "Brown rice", "Everyday rice"] },
  { id: "dairy", name: "Dairy & Eggs", count: 40, color: "#f8f3e7", crop: [1170, 59, 293, 280], departments: ["Milk & yogurt", "Cheese", "Free-range eggs"] },
  { id: "fruit", name: "Fresh Fruits", count: 21, color: "#edf0f3", crop: [1490, 50, 280, 295], departments: ["Orchard fruit", "Berries", "Tropical fruit"] },
  { id: "spices", name: "Spices", count: 12, color: "#fff1ce", crop: [1790, 88, 250, 270], departments: ["Whole spices", "Ground spices", "Herbs & blends"] },
  { id: "cooking", name: "Cooking", count: 13, color: "#edf2f5", crop: [20, 353, 297, 285], departments: ["Cooking oils", "Sauces", "Meal essentials"] },
  { id: "beverages", name: "Beverages", count: 34, color: "#fdf0e6", crop: [339, 370, 282, 262], departments: ["Juices", "Soft drinks", "Water & mixers"] },
  { id: "dish-care", name: "Dish Detergents", count: 15, color: "#fff4d9", crop: [638, 375, 250, 271], departments: ["Dish liquids", "Dishwasher tablets", "Sponges & brushes"] },
  { id: "frozen", name: "Frozen Foods", count: 11, color: "#edf7e6", crop: [901, 370, 326, 272], departments: ["Frozen vegetables", "Frozen seafood", "Ready meals"] },
  { id: "sugar", name: "Sugars", count: 8, color: "#f4f0dd", crop: [1239, 434, 249, 206], departments: ["White sugar", "Brown sugar", "Natural sweeteners"] },
  { id: "snacks", name: "Snacks", count: 31, color: "#f9e8ef", crop: [1493, 373, 288, 268], departments: ["Chips & crackers", "Cookies", "Nuts & trail mix"] },
  { id: "pets", name: "Pet Foods", count: 15, color: "#ffedbe", crop: [1787, 398, 250, 244], departments: ["Dog food", "Cat food", "Treats & supplements"] },
];
