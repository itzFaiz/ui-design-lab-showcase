import type { Metadata } from "next";
import { shoeCategories, type ShoeCategoryId } from "@/components/product-card/product-catalog";
import { FootwearListing } from "@/components/product-card/footwear/FootwearListing";

export const metadata: Metadata = { title: "Shop All Shoes | Stride" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string; offers?: string; new?: string }> }) {
  const params = await searchParams;
  const category = shoeCategories.find((item) => item.id === params.category)?.id as ShoeCategoryId | undefined;
  const mode = params.offers === "1" ? "offers" : params.new === "1" ? "new" : "all";
  return <FootwearListing key={`${category || "all"}-${mode}`} activeCategory={category} mode={mode} />;
}
