export interface RentalProduct {
  id: string;
  name: string;
  price: number;
  tile: [number, number];
  bundle?: number;
}

export interface RentalCategory {
  id: string;
  name: string;
  color: string;
  ink: string;
  description: string;
  products: RentalProduct[];
}

const definitions = [
  { id: "chairs", name: "Chairs", color: "#35133f", ink: "#abb9dd", description: "A seat for every occasion. From intimate dinners to the big celebration, find beautifully considered chairs that make everyone feel welcome.", items: [["White folding chair", 5.5], ["Blush velvet dining chair", 24], ["Oak crossback chair", 12]] },
  { id: "tables", name: "Tables", color: "#35483e", ink: "#eaa5bf", description: "Bring everyone together. Discover generous banquet tables, elegant dining tables, and little statement pieces for unforgettable gatherings.", items: [["Round pedestal table", 85], ["Oak banquet table", 130], ["Brass mirrored side table", 45]] },
  { id: "linens", name: "Linens", color: "#cd7aa2", ink: "#35133f", description: "It's all in the details. Layer your tables with soft linens, thoughtful textures, and a palette that makes the occasion feel entirely yours.", items: [["White linen tablecloth", 18], ["Blush linen napkins", 3], ["Sage linen table runner", 12]] },
  { id: "bars", name: "Bars", color: "#6f86b3", ink: "#35133f", description: "Here's to good company. Set the scene with beautifully finished bars that turn the first toast into a memorable moment.", items: [["White paneled event bar", 250], ["Oak slatted event bar", 295], ["Brass statement bar", 350]] },
  { id: "tents", name: "Tents", color: "#35133f", ink: "#a5b7dc", description: "Make room for a little magic. From a garden party to a grand reception, our canopies and marquees bring your outdoor plans to life.", items: [["White peaked canopy", 490], ["Clear-roof marquee", 1490], ["Ivory sailcloth tent", 1250]] },
  { id: "furniture", name: "Furniture", color: "#35483e", ink: "#eaa5bf", description: "Create corners worth staying in. Curated lounge furniture and finishing touches bring comfort, character, and conversation to your event.", items: [["Ivory tufted sofa", 185], ["Brass lounge armchair", 65], ["White lattice screen", 26]] },
] as const;

export const rentalCategories: RentalCategory[] = definitions.map((category, column) => ({
  ...category,
  products: [
    ...category.items.map(([name, price], row) => ({ id: `${category.id}-${row}`, name, price, tile: [column, row] as [number, number] })),
    ...category.items.map(([name, price], row) => {
      const bundle = column === 0 || column === 2 ? 10 : 2;
      return { id: `${category.id}-${row}-bundle`, name: `${name} / Set of ${bundle}`, price: price * bundle * .9, tile: [column, row] as [number, number], bundle };
    }),
  ],
}));
