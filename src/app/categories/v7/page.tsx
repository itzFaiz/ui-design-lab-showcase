import type { Metadata } from "next";
import ExpandingCategoryGallery from "@/components/categories/ExpandingCategoryGallery";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Expanding Category Gallery | UI Design Lab" };
export default function CategoriesV7() {
  const group = getPageGroup("categories");
  return <main><ExpandingCategoryGallery />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v7" /> : null}</main>;
}
