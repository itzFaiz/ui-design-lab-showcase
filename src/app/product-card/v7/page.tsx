import type { Metadata } from "next";
import FashionCollection from "@/components/product-card/fashion/FashionCollection";
import { fashionCategories } from "@/components/product-card/fashion/fashion-catalog";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Forme Fashion Collection | UI Design Lab" };
export default async function ProductCardV7({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: value } = await searchParams;
  const category = fashionCategories.find(item => item.id === value)?.id ?? "coats";
  const group = getPageGroup("product-card");
  return <main><FashionCollection key={category} category={category} />{group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v7" /> : null}</main>;
}
