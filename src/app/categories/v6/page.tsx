import type { Metadata } from "next";
import LivingBentoCategories from "@/components/categories/LivingBentoCategories";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Living Bento Categories | UI Design Lab" };
export default function CategoriesV6() {
  const group = getPageGroup("categories");
  return <main><LivingBentoCategories />{group ? <PreviewToolbar pageTitle="Categories" siblings={group.variants} activeSlug="v6" /> : null}</main>;
}
