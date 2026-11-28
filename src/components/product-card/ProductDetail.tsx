"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Heart, Minus, Plus, Ruler, ShoppingBag, ShoppingCart, Star, Truck, X, ZoomIn } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import ProductCard from "./ProductCard";
import FurnitureProductCard from "./FurnitureProductCard";
import { furniturePhotoBounds, productHref, productKey, type CatalogProduct } from "./product-catalog";
import { useProductPurchase } from "./use-product-purchase";
import styles from "./ProductDetail.module.css";

const FULL = "M32 0 H568 Q600 0 600 32 V480 Q600 512 600 512 H600 Q600 512 600 552 V588 Q600 620 568 620 H32 Q0 620 0 588 V32 Q0 0 32 0 Z";

function PurchaseControl({ product, quantity, favorite, onFavorite, onChange, location }: {
  product: CatalogProduct; quantity: number; favorite: boolean; onFavorite: () => void; onChange: (next: number) => boolean; location: "gallery" | "main" | "mobile";
}) {
  const add = useRef<HTMLButtonElement>(null);
  const increase = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const reducedMotion = useReducedMotion();
  const furniture = product.kind === "furniture";
  const CartIcon = furniture ? ShoppingBag : ShoppingCart;
  const label = furniture ? "Add to bag" : "Add to cart";
  const expanded = quantity > 0;
  useEffect(() => {
    if (pending.current) (quantity ? increase : add).current?.focus({ preventScroll: true });
    pending.current = false;
  }, [quantity]);
  function change(next: number) { pending.current = true; if (!onChange(next)) pending.current = false; }
  return <motion.div className={styles.purchaseControl} data-location={location} data-expanded={expanded} data-kind={product.kind}
    layout={!reducedMotion} transition={{ duration: reducedMotion ? 0 : .4, ease: [.22, 1, .36, 1] }}>
    {expanded ? <motion.div className={styles.counter} role="group" aria-label={`Quantity for ${product.title}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : .25 }}>
      <button type="button" title={quantity === 1 ? "Remove from cart" : "Decrease quantity"} aria-label="Decrease quantity" onClick={() => change(quantity - 1)}><Minus size={19} /></button>
      <span aria-label={`Quantity: ${quantity}`}>{quantity}</span>
      <button ref={increase} type="button" title="Increase quantity" aria-label="Increase quantity" onClick={() => change(quantity + 1)}><Plus size={19} /></button>
    </motion.div> : <>
      {furniture && <button className={styles.purchaseFavorite} type="button" aria-label={favorite ? "Remove from favorites" : "Add to favorites"} title={favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={favorite} onClick={onFavorite}><Heart size={20} fill={favorite ? "currentColor" : "none"} /></button>}
      <button ref={add} type="button" className={styles.addButton} aria-label={label} title={label} onClick={() => change(1)}><CartIcon size={21} />{location !== "gallery" && <span>{label}</span>}{location === "main" && <ArrowRight size={17} />}</button>
    </>}
  </motion.div>;
}

export default function ProductDetail({ product, related }: { product: CatalogProduct; related: CatalogProduct[] }) {
  const furniture = product.kind === "furniture";
  const collection = furniture ? "/product-card/v2" : "/product-card/v1/shop";
  const bounds = furniture ? furniturePhotoBounds[product.id] : undefined;
  const dimensionStyle = bounds ? {
    "--image-ratio": bounds.width / bounds.height,
    "--object-left": `${bounds.left / bounds.width * 100}%`,
    "--object-top": `${bounds.top / bounds.height * 100}%`,
    "--object-right": `${bounds.right / bounds.width * 100}%`,
    "--object-bottom": `${bounds.bottom / bounds.height * 100}%`,
  } as CSSProperties : undefined;
  const purchase = useProductPurchase(productKey(product), product.initialFavorite);
  const [view, setView] = useState<"overview" | "detail" | "dimensions">("overview");
  const [announcement, setAnnouncement] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const sizeGroup = useRef<HTMLFieldSetElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const guide = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const guideTitle = useId();
  const reducedMotion = useReducedMotion();
  const size = purchase.options.size || "";
  const validSize = furniture || !!product.sizes?.includes(Number(size));
  const transition = { duration: reducedMotion ? 0 : .45, ease: [.22, 1, .36, 1] as const };

  function changeQuantity(next: number) {
    if (next > 0 && !validSize) {
      setSizeError(true); setAnnouncement("Select your size before adding to cart.");
      sizeGroup.current?.querySelector<HTMLButtonElement>('[aria-label^="Size UK"]')?.focus({ preventScroll: true });
      sizeGroup.current?.scrollIntoView({ block: "center", behavior: reducedMotion ? "instant" : "smooth" });
      return false;
    }
    if (!furniture && next > 0) purchase.setOption("size", size);
    purchase.setQuantity(next);
    setAnnouncement(next ? `${product.title}: ${next} in ${furniture ? "bag" : "cart"}` : `${product.title} removed from cart`);
    return true;
  }

  function toggleFavorite() {
    purchase.setFavorite(!purchase.favorite);
    setAnnouncement(`${product.title} ${purchase.favorite ? "removed from" : "added to"} favorites`);
  }

  function controls(location: "gallery" | "main" | "mobile") {
    return <PurchaseControl product={product} quantity={purchase.quantity} favorite={purchase.favorite} onFavorite={toggleFavorite} onChange={changeQuantity} location={location} />;
  }

  return <main className={styles.page} data-kind={product.kind}>
    <div className={styles.container}>
      {furniture && <header className={styles.header}><Link href={collection}><ArrowLeft size={17} />Back to collection</Link><span>OBJECTS FOR EVERYDAY LIVING</span><span className={styles.catalogLabel}>Sample catalog</span></header>}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href={collection}>{furniture ? "Furniture" : "Footwear"}</Link><span>/</span><span aria-current="page">{product.title}</span></nav>
      <div className={styles.productLayout}>
        <div className={styles.galleryColumn}>
          <motion.div className={styles.gallery} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={transition}>
            <svg className={styles.gallerySurface} viewBox="0 0 600 620" aria-hidden="true"><path fill={furniture ? "#eeecea" : "#ffffff"} d={FULL} /></svg>
            {!furniture && <div className={styles.badges}><span className={styles.trending}>{product.badge}</span></div>}
            <div className={styles.galleryArtwork} data-view={view}><motion.div className={styles.photo} animate={{ scale: view === "detail" ? 1.7 : view === "dimensions" ? .84 : 1 }} transition={transition}><Image src={product.image.src} alt={product.image.alt} fill loading="eager" fetchPriority="high" unoptimized sizes="(max-width: 700px) 90vw, 600px" /></motion.div>
              {view === "dimensions" && bounds && <div className={styles.dimensionPlane} style={dimensionStyle}><div className={styles.heightLine}><span><b>H</b><span>{product.dimensionH} cm</span></span></div><div className={styles.widthLine}><span><b>W</b><span>{product.dimensionW} cm</span></span></div></div>}
            </div>
            <button className={styles.zoom} type="button" aria-label="Zoom product image" title="Zoom product image" onClick={() => zoom.current?.showModal()}><ZoomIn size={20} /></button>
          </motion.div>
          <div className={styles.thumbnails} role="group" aria-label="Product image views">{(["overview", "detail", ...(bounds ? ["dimensions"] : [])] as const).map((item) => <button type="button" key={item} aria-pressed={view === item} onClick={() => setView(item as typeof view)}><span className={styles.thumbPhoto}>{item === "dimensions" ? <Ruler size={26} /> : <Image src={product.image.src} alt="" fill loading="eager" unoptimized sizes="76px" style={{ objectFit: "cover", transform: item === "detail" ? "scale(1.5)" : undefined }} />}</span><span>{item === "overview" ? "Overview" : item === "detail" ? "Detail" : "Dimensions"}</span></button>)}</div>
        </div>
        <section className={styles.information} aria-label="Product information">
          <span className={styles.brand}>{product.brand} / {furniture ? "SEATING" : "FOOTWEAR"}</span>
          <div className={styles.titleRow}><h1>{product.title}</h1>{!furniture && <button className={styles.titleFavorite} type="button" aria-label={purchase.favorite ? "Remove from favorites" : "Add to favorites"} title={purchase.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={purchase.favorite} onClick={toggleFavorite}><Heart size={18} fill={purchase.favorite ? "currentColor" : "none"} /></button>}</div>
          {furniture && <span className={styles.ratingText}><Star size={14} fill="currentColor" />{product.rating} <span>Sample rating</span></span>}
          <div className={styles.price}><strong>{product.price}</strong>{product.originalPrice && <del>{product.originalPrice}</del>}{furniture && <span>{product.discount}</span>}</div>
          <p className={styles.description}>{product.description}</p>
          <div className={styles.optionSection}><span>{furniture ? "Finish" : "Color"} <strong>{product.color.name}</strong></span><span className={styles.swatch} style={{ background: product.color.value }} aria-label={product.color.name}><Check size={15} color={product.color.value === "#252525" ? "#fff" : "#242724"} /></span></div>
          {!furniture && <fieldset ref={sizeGroup} className={styles.sizes}><legend className="sr-only">Select UK shoe size</legend><div className={styles.sizeHeader}><span>Size <span>UK{size ? ` ${size}` : ""}</span></span><button type="button" className={styles.sizeGuide} onClick={() => guide.current?.showModal()}><Ruler size={14} />Size guide</button></div><div>{product.sizes?.map((item) => <button type="button" key={item} aria-pressed={size === String(item)} aria-label={`Size UK ${item}`} onClick={() => { purchase.setOption("size", String(item)); setSizeError(false); }}>{item}</button>)}</div>{sizeError && <p role="alert">Select a size to add this item.</p>}</fieldset>}
          {furniture && <dl className={styles.detailDimensions} aria-label="Product dimensions in centimetres">{[["W / Width", product.dimensionW], ["H / Height", product.dimensionH], ["D / Depth", product.dimensionD]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}<span> cm</span></dd></div>)}</dl>}
          <div className={styles.mainPurchase}>{controls("main")}</div>
          <p className={styles.cartStatus}>{purchase.quantity ? `${purchase.quantity} in your ${furniture ? "bag" : "cart"}${!furniture && size ? ` / UK ${size}` : ""}` : furniture ? "Material and measurements shown are sample catalog data." : "Choose your size for the perfect everyday fit."}</p>
          <ul className={styles.features}>{product.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul>
          <div className={styles.accordions}>
            <details><summary><Truck size={17} />Delivery & returns<ChevronDown size={16} /></summary><p>This is a demo product listing. Delivery availability, charges, and return terms will be confirmed by the seller before checkout.</p></details>
            <details><summary>Materials & care<ChevronDown size={16} /></summary><p>{product.care}</p></details>
            {furniture && <details><summary>Assembly & dimensions<ChevronDown size={16} /></summary><p>Sample dimensions: {product.dimensionW} cm wide, {product.dimensionH} cm high, and {product.dimensionD} cm deep. Confirm measurements and assembly requirements with the seller.</p></details>}
          </div>
        </section>
      </div>
      <section className={styles.related}><div className={styles.relatedHeading}><div><span>{furniture ? "A LITTLE MORE CHARACTER" : "KEEP EXPLORING"}</span><h2>{furniture ? "Complete your space" : "Find your next pair"}</h2></div><Link href={collection}>View collection<ArrowRight size={16} /></Link></div><ul>{related.map((item) => <li key={item.id}>{furniture ? <FurnitureProductCard {...item} href={productHref(item)} purchaseKey={productKey(item)} /> : <ProductCard {...item} href={productHref(item)} purchaseKey={productKey(item)} />}</li>)}</ul></section>
      <footer className={styles.footer}><span>{furniture ? "Sample catalog / Local demo cart / No checkout or payment" : "Sample catalog / Local demo cart / Demo checkout only"}</span><Link href={collection}>Back to collection<ArrowRight size={15} /></Link></footer>
    </div>
    <div className={styles.mobilePurchase}><div><small>{product.title}</small><strong>{product.price}</strong></div>{controls("mobile")}</div>
    <span className="sr-only" role="status">{announcement}</span>
    <dialog ref={zoom} className={styles.zoomDialog} aria-labelledby={dialogTitle} onClick={(event) => { if (event.target === event.currentTarget) zoom.current?.close(); }}><div className={styles.dialogHeader}><h2 id={dialogTitle}>{product.title}</h2><button type="button" title="Close image" aria-label="Close image" onClick={() => zoom.current?.close()}><X size={21} /></button></div><div className={styles.zoomedImage}><Image src={product.image.src} alt={product.image.alt} fill loading="eager" unoptimized sizes="90vw" style={{ objectFit: "contain" }} /></div></dialog>
    <dialog ref={guide} className={styles.guideDialog} aria-labelledby={guideTitle} onClick={(event) => { if (event.target === event.currentTarget) guide.current?.close(); }}><div className={styles.dialogHeader}><h2 id={guideTitle}>Sample size guide</h2><button type="button" title="Close size guide" aria-label="Close size guide" onClick={() => guide.current?.close()}><X size={21} /></button></div><p>Reference only. Confirm the brand-specific fit with the seller.</p><table><thead><tr><th>UK</th><th>US</th><th>Foot length (cm)</th></tr></thead><tbody>{product.sizes?.map((item) => <tr key={item}><td>{item}</td><td>{item + 1}</td><td>{(25 + (item - 6) * .8).toFixed(1)}</td></tr>)}</tbody></table></dialog>
  </main>;
}
