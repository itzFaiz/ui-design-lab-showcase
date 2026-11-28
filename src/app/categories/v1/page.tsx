import type { Metadata } from "next";
import CategoryExplorer from "@/components/categories/CategoryExplorer";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Arched Grocery Categories | UI Design Lab" };

export default function CategoriesV1() {
  const group = getPageGroup("categories");
  return <main><CategoryExplorer variant="arches" />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v1" /> : null}</main>;
}
