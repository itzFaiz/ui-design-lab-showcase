import type { Metadata } from "next";
import CategoryExplorer from "@/components/categories/CategoryExplorer";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Circular Grocery Categories | UI Design Lab" };

export default function CategoriesV2() {
  const group = getPageGroup("categories");
  return <main><CategoryExplorer variant="circles" />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v2" /> : null}</main>;
}
