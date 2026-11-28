import type { Metadata } from "next";

import FurnitureProductCard from "@/components/product-card/FurnitureProductCard";
import styles from "@/components/product-card/ProductList.module.css";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";
import { furnitureProducts, productHref, productKey } from "@/components/product-card/product-catalog";

export const metadata: Metadata = {
  title: "Furniture Product Cards | UI Design Lab",
};


export default function ProductCardV2() {
  const group = getPageGroup("product-card");

  return (
    <main className={styles.page}>
      <h1 className="sr-only">Furniture Product Cards</h1>
      <ul className={styles.list} aria-label="Furniture products">
        {furnitureProducts.map((product) => <li key={product.id}><FurnitureProductCard {...product} href={productHref(product)} purchaseKey={productKey(product)} /></li>)}
      </ul>
      {group ? <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v2" /> : null}
    </main>
  );
}
