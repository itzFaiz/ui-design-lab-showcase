"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import ProductCard from "../ProductCard";
import { productHref, productKey, shoeCategories, shoeProducts, type ShoeCategoryId } from "../product-catalog";
import styles from "./FootwearStore.module.css";

export function FootwearListing({ activeCategory, mode }: { activeCategory?: ShoeCategoryId; mode: "all" | "offers" | "new" }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const visible = useMemo(() => {
    const result = shoeProducts.filter((product) =>
      (!activeCategory || product.shoeCategory === activeCategory) &&
      (mode !== "offers" || !!product.originalPrice) &&
      (mode !== "new" || product.badge === "New") &&
      `${product.title} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase())
    );
    if (sort === "price-low") result.sort((a, b) => Number(a.price.slice(1)) - Number(b.price.slice(1)));
    if (sort === "price-high") result.sort((a, b) => Number(b.price.slice(1)) - Number(a.price.slice(1)));
    return result;
  }, [activeCategory, mode, query, sort]);

  const title = activeCategory ? shoeCategories.find((item) => item.id === activeCategory)?.title : mode === "offers" ? "Offers" : mode === "new" ? "New collection" : "Find your stride.";

  return <main className={styles.container}>
    <div className={styles.listingHead}><nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/product-card/v1">Home</Link><span>/</span><Link href="/product-card/v1/shop">Shop</Link>{(activeCategory || mode !== "all") && <><span>/</span><span aria-current="page">{title}</span></>}</nav><h1>{title}</h1><p>Discover pairs for quick runs, long days, and everything in between.</p></div>
    <nav className={styles.shopCategories} aria-label="Shop categories"><Link href="/product-card/v1/shop" aria-current={!activeCategory && mode === "all" ? "page" : undefined}>All shoes</Link>{shoeCategories.map((category) => <Link key={category.id} href={`/product-card/v1/shop?category=${category.id}`} aria-current={activeCategory === category.id ? "page" : undefined}>{category.title}</Link>)}<Link href="/product-card/v1/shop?offers=1" aria-current={mode === "offers" ? "page" : undefined}>Offers</Link><Link href="/product-card/v1/shop?new=1" aria-current={mode === "new" ? "page" : undefined}>New</Link></nav>
    <div className={styles.listingTools}><span>{visible.length} {visible.length === 1 ? "style" : "styles"}</span><div className={styles.toolControls}><label><Search size={16} /><input type="search" aria-label="Search shoes" placeholder="Search shoes" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select aria-label="Sort shoes" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div></div>
    <section className={styles.listing} aria-label="Shoe products">{visible.length ? <ul className={`${styles.productGrid} ${styles.compactGrid} ${styles.shopGrid}`}>{visible.map((product) => <li key={product.id}><div className={styles.cardWrap}><ProductCard {...product} href={productHref(product)} purchaseKey={productKey(product)} /></div></li>)}</ul> : <div className={styles.noResults}>No shoes match your search. Try a different term.</div>}</section>
  </main>;
}
