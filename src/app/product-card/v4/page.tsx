import type { Metadata } from "next";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import FruitCiderSlider from "@/components/product-card/FruitCiderSlider";
import styles from "@/components/product-card/FruitCiderSlider.module.css";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Rotating Fruit Cider Slider | UI Design Lab" };

export default function ProductCardV4() {
  const group = getPageGroup("product-card");
  return <main className={styles.page}>
    <FruitCiderSlider />
    {group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v4" /> : null}
  </main>;
}
