import type { Metadata } from "next";
import PhotoCategoryShowcase from "@/components/categories/PhotoCategoryShowcase";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Bakery Category Collection | UI Design Lab" };
export default function CategoriesV5() {
  const group = getPageGroup("categories");
  return <main><PhotoCategoryShowcase theme="bakery" />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v5" /> : null}</main>;
}
