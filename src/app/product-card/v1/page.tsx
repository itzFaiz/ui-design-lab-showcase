import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import ProductCard from "@/components/product-card/ProductCard";
import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { productHref, productKey, shoeCategories, shoeProducts } from "@/components/product-card/product-catalog";
import { getPageGroup } from "@/lib/pages-registry";
import styles from "@/components/product-card/footwear/FootwearStore.module.css";

export const metadata: Metadata = { title: "Stride | Everyday Footwear", description: "Explore the Stride sample footwear collection." };

export default function FootwearHome() {
  const group = getPageGroup("product-card");
  const lineup = shoeProducts.slice(0, 4);
  const offers = shoeProducts.filter((product) => product.originalPrice);
  const newCollection = shoeProducts.filter((product) => product.badge === "New");

  function productCards(products: typeof shoeProducts, badge?: string) {
    return <ul className={`${styles.productGrid} ${styles.compactGrid}`}>{products.map((product) => <li key={product.id}><div className={styles.cardWrap}><ProductCard {...product} href={productHref(product)} purchaseKey={productKey(product)} badge={badge || product.badge} /></div></li>)}</ul>;
  }

  return <><main>
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroImage}><Image src="/product-card-running-shoes.jpg" alt="Black running shoe in motion" fill priority unoptimized sizes="(max-width: 650px) 100vw, 65vw" /></div>
      <div className={styles.heroInner}><span className={styles.eyebrow}>THE EVERYDAY EDIT / 01</span><h1 id="hero-title">Made for<br />the move.</h1><p>Light on your feet, easy on your day. Find the pair that takes you everywhere.</p><Link className={styles.primaryLink} href="/product-card/v1/shop">Explore the collection <ArrowRight size={17} /></Link><span className={styles.heroIndex}>THREE WAYS TO MOVE</span></div>
    </section>
    <div className={styles.serviceBar}><div><Truck size={19} /> Everyday-ready styles</div><div><ShieldCheck size={19} /> Considered details</div><div><RotateCcw size={19} /> Explore before you decide</div></div>

    <section id="categories" className={`${styles.section} ${styles.container}`} aria-labelledby="categories-title">
      <div className={styles.sectionHeader}><div><span className={styles.eyebrow}>FIND YOUR PACE</span><h2 className={styles.sectionTitle} id="categories-title">Shop by category</h2><p className={styles.sectionLead}>A pair for every kind of day.</p></div><Link className={styles.textLink} href="/product-card/v1/shop">View all shoes <ArrowRight size={15} /></Link></div>
      <ul className={styles.categoryGrid}>{shoeCategories.map((category) => <li key={category.id}><Link href={`/product-card/v1/shop?category=${category.id}`} className={styles.categoryLink}><span className={styles.categoryImage}><Image src={category.image} alt="" fill unoptimized sizes="(max-width: 650px) 90vw, 30vw" /></span><span className={styles.categoryCopy}><span><strong>{category.title}</strong><small>{category.description}</small></span><ArrowRight size={18} /></span></Link></li>)}</ul>
    </section>

    <section className={`${styles.section} ${styles.container} ${styles.lineupSection}`} aria-labelledby="featured-title"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>CURATED FOR THE EVERYDAY</span><h2 className={styles.sectionTitle} id="featured-title">The lineup</h2><p className={styles.sectionLead}>A little of everything, picked to move with you.</p></div><Link className={styles.textLink} href="/product-card/v1/shop">Shop all shoes <ArrowRight size={15} /></Link></div>{productCards(lineup)}</section>

    <section className={styles.offersBand} aria-labelledby="offers-title"><div className={`${styles.container} ${styles.offersLayout}`}><div className={styles.offersIntro}><span className={styles.eyebrow}>THE GOOD FINDS</span><h2 id="offers-title" className={styles.sectionTitle}>Offers worth<br />a closer look.</h2><p className={styles.sectionLead}>A few favorites at a little less. Prices shown are sample storefront data.</p><Link className={styles.textLink} href="/product-card/v1/shop?offers=1">See all offers <ArrowRight size={15} /></Link></div>{productCards(offers, "Offer")}</div></section>

    <section className={`${styles.section} ${styles.container}`} aria-labelledby="new-title"><div className={styles.sectionHeader}><div><span className={styles.eyebrow}>FRESH IN THE EDIT</span><h2 className={styles.sectionTitle} id="new-title">New collection</h2><p className={styles.sectionLead}>Fresh colors and textures for the next step.</p></div><Link className={styles.textLink} href="/product-card/v1/shop?new=1">Explore new arrivals <ArrowRight size={15} /></Link></div>{productCards(newCollection)}</section>

    <section id="story" className={styles.story}><div className={`${styles.container} ${styles.storyGrid}`}><div className={styles.storyImage}><Image src="/product-card-white-shoes.jpg" alt="White everyday sneakers" fill unoptimized sizes="(max-width: 650px) 100vw, 48vw" /></div><div><span className={styles.eyebrow}>OUR APPROACH</span><h2>Easy to wear.<br />Hard to leave behind.</h2><p>Some days call for a bold color. Others, a pair that goes with everything. Stride keeps the choice simple: useful details, comfortable shapes, and a little personality in every step.</p><ul><li><Check size={16} /> Styles for different rhythms</li><li><Check size={16} /> Colors for different days</li><li><Check size={16} /> Comfortable everyday shapes</li></ul><Link className={styles.textLink} href="/product-card/v1/shop">Find your pair <ArrowRight size={15} /></Link></div></div></section>
    <section className={`${styles.section} ${styles.container} ${styles.faq}`} aria-labelledby="faq-title"><div><span className={styles.eyebrow}>GOOD TO KNOW</span><h2 id="faq-title" className={styles.sectionTitle}>A little clarity<br />goes a long way.</h2></div><div><details><summary>How do I choose a size?</summary><p>Open a shoe&apos;s detail page to see the available UK sizes and the sample size guide. Confirm actual sizing with a seller before buying.</p></details><details><summary>Can I place a real order here?</summary><p>Not yet. This is an interactive UI demo. The bag and checkout show the complete front-end journey but do not charge you or submit an order to a store.</p></details><details><summary>Does the bag stay when I leave the page?</summary><p>Yes, this demo keeps your selection in your browser&apos;s local storage until you remove it or complete the demo checkout.</p></details></div></section>
  </main>{group && <PreviewToolbar pageTitle="Product Card" siblings={group.variants} activeSlug="v1" />}</>;
}
