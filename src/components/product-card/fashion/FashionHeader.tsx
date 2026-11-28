"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Menu, Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import { useRef, useState } from "react";
import { useProductPurchase } from "../use-product-purchase";
import { collectionHref, fashionCategories, fashionHref, fashionPrice, fashionProducts } from "./fashion-catalog";
import FashionImage from "./FashionImage";
import styles from "./FashionShowroom.module.css";

function useFashionBag() {
  const blazer = useProductPurchase("fashion:alof-blazer");
  const utility = useProductPurchase("fashion:utility-jacket");
  const wool = useProductPurchase("fashion:wool-jacket");
  const shirt = useProductPurchase("fashion:studio-shirt");
  const hat = useProductPurchase("fashion:plaid-hat");
  return [blazer, utility, wool, shirt, hat].map((purchase, index) => ({ product: fashionProducts[index], purchase }));
}

export default function FashionHeader({ detail = false }: { detail?: boolean }) {
  const nav = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const bag = useRef<HTMLDialogElement>(null);
  const [menu, setMenu] = useState<"root" | "shop" | "collections">("root");
  const [query, setQuery] = useState("");
  const entries = useFashionBag().filter(entry => entry.purchase.quantity > 0);
  const count = entries.reduce((sum, entry) => sum + entry.purchase.quantity, 0);
  const total = entries.reduce((sum, entry) => sum + entry.purchase.quantity * entry.product.price, 0);
  const results = fashionProducts.filter(product => `${product.name} ${product.color}`.toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <header className={styles.header}>
      <div className={styles.headerLeft}><button type="button" aria-label="Open navigation" title="Menu" onClick={() => { setMenu("root"); nav.current?.showModal(); }}><Menu size={21} /></button>{detail && <Link className={styles.collectionBack} href={collectionHref()} aria-label="Back to collection"><ArrowLeft size={16} /><span>Collection</span></Link>}</div>
      <Link href={collectionHref()} className={styles.wordmark} aria-label="Forme collection">F O R M E</Link>
      <div className={styles.headerRight}><button type="button" aria-label="Search products" title="Search" onClick={() => { setQuery(""); search.current?.showModal(); }}><Search size={18} /></button><button type="button" className={styles.bagButton} aria-label={`Open bag, ${count} items`} title="Shopping bag" onClick={() => bag.current?.showModal()}><span>Bag</span><sup>{count}</sup></button></div>
    </header>
    <dialog ref={nav} className={styles.navigation} aria-label="Main navigation" onClose={() => setMenu("root")}>
      <div className={styles.navHeader}>{menu !== "root" ? <button type="button" className={styles.navBack} onClick={() => setMenu("root")}><ArrowLeft size={20} />Back</button> : <span />}<span className={styles.wordmark}>F O R M E</span><button type="button" aria-label="Close navigation" title="Close" onClick={() => nav.current?.close()}><X size={27} /></button></div>
      <nav className={styles.menuLinks} aria-label={menu === "root" ? "Main sections" : "Shop categories"}>
        {menu === "root" ? <><button type="button" className={styles.wipeLink} onClick={() => setMenu("shop")}>Shop</button><button type="button" className={styles.wipeLink} onClick={() => setMenu("collections")}>Collections</button></> : menu === "shop" ? fashionCategories.map(category => <Link className={styles.wipeLink} key={category.id} href={collectionHref(category.id)} onClick={() => nav.current?.close()}>{category.name}</Link>) : <><Link className={styles.wipeLink} href={collectionHref("exclusive")} onClick={() => nav.current?.close()}>The Everyday Edit</Link><Link className={styles.wipeLink} href={collectionHref("coats")} onClick={() => nav.current?.close()}>Form & Function</Link></>}
      </nav>
      <footer className={styles.navFooter}><span>Independent forms. Everyday expression.</span><span>Collection No. 01 / 2026</span></footer>
    </dialog>
    <dialog ref={search} className={styles.searchDialog} aria-label="Find a product" onClick={event => { if (event.target === event.currentTarget) search.current?.close(); }}>
      <div className={styles.dialogHeading}><h2>Find your next form.</h2><button type="button" aria-label="Close search" title="Close" onClick={() => search.current?.close()}><X size={21} /></button></div>
      <label className={styles.searchInput}><Search size={20} /><input aria-label="Search the collection" type="search" placeholder="Search the collection" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <ul className={styles.searchResults}>{results.map(product => <li key={product.id}><Link href={fashionHref(product)} onClick={() => search.current?.close()}><span className={styles.resultImage}><FashionImage product={product} /></span><span>{product.name}<small>{fashionPrice(product.price)}</small></span><ArrowRight size={18} /></Link></li>)}</ul>
      {!results.length && <p className={styles.emptyMessage}>No products found for &quot;{query}&quot;.</p>}
    </dialog>
    <dialog ref={bag} className={styles.bagDialog} aria-label="Your bag" onClick={event => { if (event.target === event.currentTarget) bag.current?.close(); }}>
      <div className={styles.dialogHeading}><h2>Your bag <small>({count})</small></h2><button type="button" aria-label="Close bag" title="Close" onClick={() => bag.current?.close()}><X size={21} /></button></div>
      {entries.length ? <><ul className={styles.bagList}>{entries.map(({ product, purchase }) => <li key={product.id}><Link className={styles.bagImage} href={fashionHref(product)} onClick={() => bag.current?.close()} aria-label={`View ${product.name}`}><FashionImage product={product} /></Link><div className={styles.bagLineInfo}><Link href={fashionHref(product)} onClick={() => bag.current?.close()}>{product.name}</Link><span>{product.color} / {purchase.options.size || "One size"}</span><div className={styles.quantity} role="group" aria-label={`Bag quantity for ${product.name}`}><button type="button" title="Decrease quantity" aria-label={`Decrease ${product.name}`} onClick={() => purchase.setQuantity(purchase.quantity - 1)}><Minus size={15} /></button><span>{purchase.quantity}</span><button type="button" title="Increase quantity" aria-label={`Increase ${product.name}`} disabled={purchase.quantity >= 10} onClick={() => purchase.setQuantity(purchase.quantity + 1)}><Plus size={15} /></button></div></div><strong>{fashionPrice(product.price * purchase.quantity)}</strong></li>)}</ul><div className={styles.subtotal}><span>Subtotal</span><strong>{fashionPrice(total)}</strong></div><p className={styles.bagNote}><Check size={14} />Saved on this device.</p><p className={styles.bagNote}>Demo collection. No checkout or payment. Delivery and availability are not included.</p></> : <div className={styles.emptyBag}><ShoppingBag size={35} /><h3>A little room for something new.</h3><Link href={collectionHref()} onClick={() => bag.current?.close()}>Explore the collection<ArrowRight size={16} /></Link></div>}
    </dialog>
  </>;
}
