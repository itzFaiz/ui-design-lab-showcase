import type { Metadata } from "next";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";
import VelunoStore from "@/components/product-card/veluno/VelunoStore";

export const metadata: Metadata = {
  title: "Veluno Electronics | UI Design Lab",
  description: "Shop considered technology at Veluno.",
};

export default function ProductCardV9() {
  const group = getPageGroup("product-card");
  return <main>
    <VelunoStore />
    {group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v9" /> : null}
  </main>;
}
