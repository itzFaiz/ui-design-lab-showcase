"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { useProductPurchase } from "../use-product-purchase";
import { collectionHref, fashionHref, fashionPrice, fashionProducts, type FashionProduct } from "./fashion-catalog";
import FashionHeader from "./FashionHeader";
import FashionImage from "./FashionImage";
import styles from "./FashionShowroom.module.css";

function LookHotspot() {
  const [open, setOpen] = useState(false);
  const hat = fashionProducts[4];
  const purchase = useProductPurchase("fashion:plaid-hat");
  return <div className={styles.lookHotspot}>
    <button type="button" className={styles.hotspotDot} aria-label="Shop the plaid bucket hat" title="Shop this piece" aria-expanded={open} onClick={() => setOpen(value => !value)}><Plus size={15} /></button>
    {open && <div className={styles.lookCard} role="region" aria-label="Shop the look"><button type="button" className={styles.lookClose} aria-label="Close shop the look" title="Close" onClick={() => setOpen(false)}><X size={14} /></button><FashionImage product={hat} /><Link href={fashionHref(hat)}>{hat.name}</Link><span>{fashionPrice(hat.price)}</span><button type="button" className={styles.lookAdd} disabled={purchase.quantity >= 10} onClick={() => { purchase.setOption("size", "One size"); purchase.setQuantity(purchase.quantity + 1); }}>{purchase.quantity ? <><Check size={13} />In bag ({purchase.quantity})</> : "Add to bag"}</button></div>}
  </div>;
}

export default function FashionDetail({ product }: { product: FashionProduct }) {
  const purchase = useProductPurchase(`fashion:${product.id}`);
  const gallery = useRef<HTMLDivElement>(null);
  const sizes = useRef<HTMLFieldSetElement>(null);
  const infoDialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<"description" | "delivery" | "sizes">("description");
  const [error, setError] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: gallery, offset: ["start start", "end end"] });
  const size = purchase.options.size || (product.sizes.length === 1 ? product.sizes[0] : "");
  const valid = product.sizes.includes(size) && !product.unavailable.includes(size);

  function add() {
    if (!valid) {
      setError(true); setAnnouncement("Choose an available size before adding to your bag.");
      sizes.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
      sizes.current?.scrollIntoView({ block: "center", behavior: reducedMotion ? "instant" : "smooth" });
      return;
    }
    purchase.setOption("size", size); purchase.setQuantity(Math.min(purchase.quantity + 1, 10));
    setAnnouncement(`${product.name} added to your bag, size ${size}`);
  }
  function showInfo(next: typeof info) { setInfo(next); infoDialog.current?.showModal(); }
  function purchaseButton() {
    return purchase.quantity ? <div className={styles.detailCounter} role="group" aria-label={`Quantity for ${product.name}`}><button type="button" aria-label="Decrease product quantity" title="Decrease quantity" onClick={() => purchase.setQuantity(purchase.quantity - 1)}><Minus size={18} /></button><span>{purchase.quantity} in bag</span><button type="button" aria-label="Increase product quantity" title="Increase quantity" disabled={purchase.quantity >= 10} onClick={add}><Plus size={18} /></button></div> : <button type="button" className={styles.purchaseButton} onClick={add}>Add to bag<ArrowRight size={18} /></button>;
  }

  return <section className={styles.page} aria-label={`${product.name} detail`}><FashionHeader detail />
    <div className={styles.detailLayout}>
      <nav className={styles.detailRail} aria-label="Product information links"><div className={styles.progressTrack}><motion.span style={{ scaleY: scrollYProgress }} /></div><button type="button" onClick={() => showInfo("sizes")}>Size guide</button><button type="button" onClick={() => showInfo("delivery")}>Delivery & returns</button><button type="button" onClick={() => showInfo("description")}>Description</button></nav>
      <div ref={gallery} className={styles.detailGallery}>
        {[false, true].map(back => <motion.figure className={styles.garmentFigure} key={String(back)} initial={{ opacity: reducedMotion || back ? 1 : 0, y: reducedMotion || back ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .5, ease: [.22, 1, .36, 1] }}><FashionImage product={product} back={back} /><figcaption><span>{back ? "02 / Back" : "01 / Front"}</span><span>{product.color}</span></figcaption></motion.figure>)}
        {product.model && [false, true].map(back => <figure className={styles.modelFigure} key={`model-${back}`}><div className={styles.modelMeasurements}><span>Model wears<strong>Size 48</strong></span><span>Model measures<strong>185 cm</strong></span></div><div className={styles.modelPhoto}><span className={styles.modelCrop}><span style={{ left: back ? "-100%" : "0" }}><Image src="/fashion-v7-model-cutouts.png" alt={`Model wearing the camel blazer, ${back ? "back" : "front"} view`} fill unoptimized sizes="1200px" loading="eager" /></span></span>{back && <LookHotspot />}</div><figcaption>{back ? "04 / Complete the look" : "03 / On the body"}</figcaption></figure>)}
        <div className={styles.galleryEnd}><span>A considered shape. An everyday piece.</span><Link href={collectionHref(product.category)}>Back to the collection<ArrowRight size={16} /></Link></div>
      </div>
      <aside className={styles.productInfo} aria-label="Purchase details"><span className={styles.eyebrow}>FORME / COLLECTION NO. 01</span><h1>{product.name}</h1><div className={styles.mobileProductPreview}><FashionImage product={product} /></div><span className={styles.detailPrice}>{fashionPrice(product.price)}</span><div className={styles.colorOption}><span>Colour: {product.color}</span><span className={styles.swatch} style={{ background: product.swatch }} title={product.color}><Check size={12} color={product.swatch === "#25262b" ? "white" : "#2f2d2f"} /></span></div>
        <fieldset ref={sizes} className={styles.sizes}><legend>Choose a size</legend><div>{product.sizes.map(value => <button type="button" key={value} disabled={product.unavailable.includes(value)} aria-label={`Size ${value}`} aria-pressed={size === value} title={product.unavailable.includes(value) ? `Size ${value} unavailable` : `Size ${value}`} onClick={() => { purchase.setOption("size", value); setError(false); }}>{value}</button>)}</div>{error && <p role="alert">Please choose an available size.</p>}</fieldset>
        <p className={styles.detailDescription}>{product.description}</p><button type="button" className={styles.moreDetails} onClick={() => showInfo("description")}>Details & care<Plus size={15} /></button><div className={styles.purchaseArea}>{purchaseButton()}<small>Sample collection / Local demo bag</small></div>
      </aside>
    </div>
    <div className={styles.mobilePurchase}><span>{fashionPrice(product.price)}<small>{size || "Choose a size"}</small></span>{purchaseButton()}</div>
    <span className="sr-only" role="status">{announcement}</span>
    <dialog ref={infoDialog} className={styles.infoDialog} aria-label={info === "sizes" ? "Size guide" : info === "delivery" ? "Delivery and returns" : "Product description"} onClick={event => { if (event.target === event.currentTarget) infoDialog.current?.close(); }}><div className={styles.dialogHeading}><h2>{info === "sizes" ? "Size guide" : info === "delivery" ? "Delivery & returns" : "Details & care"}</h2><button type="button" aria-label="Close product information" title="Close" onClick={() => infoDialog.current?.close()}><X size={21} /></button></div>
      {info === "sizes" ? <><p>Sample sizing only. Confirm brand measurements and fit before purchasing.</p>{product.sizes.length === 1 ? <p>One size. Confirm the hat circumference with the seller.</p> : <table><thead><tr><th>Size</th><th>Chest (cm)</th><th>Fit</th></tr></thead><tbody>{product.sizes.map((value, i) => <tr key={value}><td>{value}</td><td>{88 + i * 4}</td><td>Regular</td></tr>)}</tbody></table>}</> : info === "delivery" ? <p>This is a demo storefront. Delivery availability, charges, and return terms must be confirmed by the seller. No orders or payments are processed here.</p> : <><p>{product.description}</p><p>Store on a suitable hanger and follow the garment care label. Product imagery and specifications are illustrative sample data.</p></>}
    </dialog>
  </section>;
}
