"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, GalleryHorizontalEnd, LayoutGrid } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { collectionHref, fashionCategories, fashionHref, fashionPrice, fashionProducts, type FashionCategoryId } from "./fashion-catalog";
import FashionHeader from "./FashionHeader";
import FashionImage from "./FashionImage";
import styles from "./FashionShowroom.module.css";

export default function FashionCollection({ category = "coats" }: { category?: FashionCategoryId }) {
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(false);
  const reducedMotion = useReducedMotion();
  const router = useRouter();
  const products = category === "exclusive" ? fashionProducts : fashionProducts.filter(product => product.category === category);
  const current = products[index % products.length];
  const title = fashionCategories.find(item => item.id === category)?.name ?? "Coats & Jackets";
  function move(direction: number) { setIndex(value => (value + direction + products.length) % products.length); }

  return <section className={styles.page} aria-label="Forme fashion collection"><FashionHeader />
    <div className={styles.collectionControls}><label><span className="sr-only">Collection category</span><select aria-label="Collection category" value={category} onChange={event => router.push(collectionHref(event.target.value as FashionCategoryId))}>{fashionCategories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" className={styles.viewMode} aria-pressed={grid} onClick={() => setGrid(value => !value)}>{grid ? <GalleryHorizontalEnd size={17} /> : <LayoutGrid size={17} />}<span>{grid ? "View showcase" : "View grid"}</span></button></div>
    {!grid ? <section className={styles.hero} aria-label={`${title} showcase`}>
      <div className={styles.thumbnails} role="group" aria-label="Featured pieces">{products.map((product, i) => <button type="button" key={product.id} aria-label={`Feature ${product.name}`} aria-pressed={i === index} title={product.name} onClick={() => setIndex(i)}><FashionImage product={product} /><span /></button>)}</div>
      <h1>{title}</h1>
      <div className={styles.heroStage}>
        {products.length > 1 && <><span className={`${styles.ghost} ${styles.ghostLeft}`}><FashionImage product={products[(index + products.length - 1) % products.length]} /></span><span className={`${styles.ghost} ${styles.ghostRight}`}><FashionImage product={products[(index + 1) % products.length]} /></span></>}
        <motion.div key={current.id} className={styles.featuredPiece} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .6, ease: [.22, 1, .36, 1] }}><Link href={fashionHref(current)} aria-label={`Explore ${current.name}`}><FashionImage product={current} /></Link></motion.div>
      </div>
      <div className={styles.heroBottom}><div className={styles.carouselControls}><button type="button" aria-label="Previous featured piece" title="Previous" disabled={products.length < 2} onClick={() => move(-1)}><ArrowLeft size={19} /></button><span>{String(index + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}</span><button type="button" aria-label="Next featured piece" title="Next" disabled={products.length < 2} onClick={() => move(1)}><ArrowRight size={19} /></button></div><Link href={fashionHref(current)}>{current.name}<ArrowRight size={18} /></Link></div>
    </section> : <h1 className={styles.gridTitle}>{title}</h1>}
    <section className={styles.collectionGrid} aria-label={`${title} products`}>{products.map(product => <Link href={fashionHref(product)} key={product.id} className={styles.collectionProduct}><div className={styles.collectionPhoto}><FashionImage product={product} hoverBack={product.category === "coats"} /></div><div className={styles.collectionCaption}><span>{product.name}<small>{product.color}</small></span><span>{fashionPrice(product.price)}</span></div></Link>)}</section>
    <footer className={styles.footer}><span>FORME / Collection No. 01</span><span>Sample fashion catalog / Local demo bag</span></footer>
  </section>;
}
