import Image from "next/image";
import type { FashionProduct } from "./fashion-catalog";
import styles from "./FashionShowroom.module.css";

export default function FashionImage({ product, back = false, hoverBack = false }: { product: FashionProduct; back?: boolean; hoverBack?: boolean }) {
  function atlas(backView: boolean, decorative = false) {
    return <span className={styles.garmentAtlas} style={{ left: `${-product.column * 100}%`, top: backView ? "-100%" : "0" }}>
      <Image src="/fashion-v7-garments.png" alt={decorative ? "" : `${product.name}, ${hoverBack ? "front and back views" : backView ? "back view" : "front view"}`} fill unoptimized sizes="2500px" loading="eager" draggable={false} />
    </span>;
  }
  return <span className={styles.productImage}>{hoverBack ? <><span className={styles.frontView}>{atlas(back)}</span><span className={styles.backView} aria-hidden="true">{atlas(!back, true)}</span></> : atlas(back)}</span>;
}
