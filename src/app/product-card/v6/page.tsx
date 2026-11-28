import type { Metadata } from "next";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import RentalCategoryShowcase from "@/components/product-card/RentalCategoryShowcase";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Event Rental Collection | UI Design Lab" };

export default function ProductCardV6() {
  const group = getPageGroup("product-card");
  return <main>
    <RentalCategoryShowcase />
    {group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v6" /> : null}
  </main>;
}
