import type { Metadata } from "next";
import PhotoCategoryShowcase from "@/components/categories/PhotoCategoryShowcase";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Home Interior Categories | UI Design Lab" };
export default function CategoriesV4() {
  const group = getPageGroup("categories");
  return <main><PhotoCategoryShowcase theme="interiors" />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v4" /> : null}</main>;
}
