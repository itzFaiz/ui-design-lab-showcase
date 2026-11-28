import type { Metadata } from "next";
import MatchaSelector from "@/components/product-card/MatchaSelector";
import styles from "@/components/product-card/MatchaSelector.module.css";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

export const metadata: Metadata = { title: "Matcha Selector | UI Design Lab" };

export default function ProductCardV3() {
  const group = getPageGroup("product-card");
  return <main className={styles.page}><MatchaSelector />{group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v3" /> : null}</main>;
}
