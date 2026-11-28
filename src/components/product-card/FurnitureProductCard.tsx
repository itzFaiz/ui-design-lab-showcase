"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import styles from "./FurnitureProductCard.module.css";
import { useProductPurchase } from "./use-product-purchase";

export interface FurnitureProductCardProps {
  href?: string;
  purchaseKey?: string;
  image?: { src?: string; alt?: string };
  imageAlt?: string;
  title?: string;
  brand?: string;
  material?: string;
  discount?: string;
  dimensionW?: string;
  dimensionH?: string;
  dimensionD?: string;
  rating?: string;
  originalPrice?: string;
  price?: string;
  cardColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
  accentColor?: string;
  badgeDarkColor?: string;
  badgeLightColor?: string;
  iconColor?: string;
  font?: Pick<CSSProperties, "fontFamily" | "fontStyle">;
  initialFavorite?: boolean;
  onFavoriteChange?: (favorite: boolean) => void;
  onAddToCart?: () => void;
  onQuantityChange?: (quantity: number) => void;
  style?: CSSProperties;
}

export default function FurnitureProductCard({
  href,
  purchaseKey,
  image,
  imageAlt,
  title = "Merano Chair",
  brand = "TON",
  material = "Oak",
  discount = "- 50%",
  dimensionW = "58",
  dimensionH = "79",
  dimensionD = "60",
  rating = "4.9",
  originalPrice = "$399",
  price = "$199",
  cardColor = "#ffffff",
  surfaceColor = "#eeecea",
  textColor = "#1d1a17",
  mutedColor = "#8b8175",
  accentColor = "#d7a13e",
  badgeDarkColor = "#3e4036",
  badgeLightColor = "#ffffff",
  iconColor = "#2a251f",
  font,
  initialFavorite = false,
  onFavoriteChange,
  onAddToCart,
  onQuantityChange,
  style,
}: FurnitureProductCardProps) {
  const { favorite, setFavorite, quantity, setQuantity } = useProductPurchase(purchaseKey, initialFavorite);
  const [announcement, setAnnouncement] = useState("");
  const bagRef = useRef<HTMLButtonElement>(null);
  const increaseRef = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<"bag" | "increase" | null>(null);
  const reducedMotion = useReducedMotion();
  const expanded = quantity > 0;
  const transition = { duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] as const };

  useEffect(() => {
    if (focusTarget.current === "bag") bagRef.current?.focus({ preventScroll: true });
    if (focusTarget.current === "increase") increaseRef.current?.focus({ preventScroll: true });
    focusTarget.current = null;
  }, [quantity]);

  function toggleFavorite() {
    const next = !favorite;
    setFavorite(next);
    onFavoriteChange?.(next);
  }

  function changeQuantity(next: number) {
    if (quantity === 0) focusTarget.current = "increase";
    if (next === 0) focusTarget.current = "bag";
    setQuantity(next);
    setAnnouncement(next ? `${title}: ${next} in bag` : `${title} removed from bag`);
    onQuantityChange?.(next);
    if (next > quantity) onAddToCart?.();
  }

  const colors = {
    "--card": cardColor,
    "--surface": surfaceColor,
    "--text": textColor,
    "--muted": mutedColor,
    "--accent": accentColor,
    "--badge-dark": badgeDarkColor,
    "--badge-light": badgeLightColor,
    "--icon": iconColor,
    ...font,
    ...style,
  } as CSSProperties;

  return (
    <article className={styles.card} style={colors} aria-label={title}>
      <svg className={styles.surface} viewBox="0 0 472 522" aria-hidden="true">
        <path fill={surfaceColor} d="M24 0 H448 Q472 0 472 24 V395 Q472 419 448 419 H291 Q267 419 267 443 V498 Q267 522 243 522 H24 Q0 522 0 498 V24 Q0 0 24 0 Z" />
      </svg>
      {discount && <span className={styles.discount}>{discount}</span>}
      <span className={styles.material}>{material}</span>
      <div className={styles.imageFrame}>
        <Image src={image?.src || "/product-card-chair.jpg"} alt={imageAlt || image?.alt || "Wooden chair product photo"} fill sizes="160px" unoptimized className={styles.image} />
        {href && <Link href={href} className={styles.imageLink} aria-label={`View ${title}`} />}
      </div>
      <dl className={styles.dimensions} aria-label="Product dimensions">
        <div><dt><abbr title="Width">W</abbr></dt><dd>{dimensionW}</dd></div>
        <div><dt><abbr title="Height">H</abbr></dt><dd>{dimensionH}</dd></div>
        <div><dt><abbr title="Depth">D</abbr></dt><dd>{dimensionD}</dd></div>
      </dl>
      <div className={styles.rating} aria-label={`Rated ${rating} out of 5`}>
        <Star fill="currentColor" aria-hidden="true" />
        <span>{rating}</span>
      </div>
      <div className={styles.actions}>
        <motion.div className={styles.actionSurface} style={{ left: 0 }} aria-hidden="true" initial={false} animate={{ width: expanded ? "50.1%" : "46.91%", borderRadius: expanded ? "3.462cqi 0cqi 0cqi 3.462cqi" : "3.462cqi 3.462cqi 3.462cqi 3.462cqi" }} transition={transition} />
        <motion.div className={styles.actionSurface} style={{ right: 0 }} aria-hidden="true" initial={false} animate={{ width: expanded ? "50.1%" : "46.91%", borderRadius: expanded ? "0cqi 3.462cqi 3.462cqi 0cqi" : "3.462cqi 3.462cqi 3.462cqi 3.462cqi" }} transition={transition} />
        {expanded ? (
          <motion.div className={styles.counter} role="group" aria-label={`Quantity for ${title}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 0.25, delay: reducedMotion ? 0 : 0.1 }}>
            <button type="button" aria-label="Decrease quantity" title={quantity === 1 ? "Remove from bag" : "Decrease quantity"} onClick={() => changeQuantity(quantity - 1)}><Minus size={18} aria-hidden="true" /></button>
            <span className={styles.quantityValue} aria-label={`Quantity: ${quantity}`}>
              <AnimatePresence initial={false}>
                <motion.span key={quantity} initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} aria-hidden="true">{quantity}</motion.span>
              </AnimatePresence>
            </span>
            <button ref={increaseRef} type="button" aria-label="Increase quantity" title="Increase quantity" onClick={() => changeQuantity(quantity + 1)}><Plus size={18} aria-hidden="true" /></button>
          </motion.div>
        ) : (
          <>
            <motion.button className={`${styles.action} ${styles.favorite}`} type="button" aria-label={favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={favorite} title={favorite ? "Remove from favorites" : "Add to favorites"} onClick={toggleFavorite} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>
              <Heart fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
            </motion.button>
            <motion.button ref={bagRef} className={`${styles.action} ${styles.bag}`} type="button" aria-label="Add to bag" title="Add to bag" onClick={() => changeQuantity(1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>
              <ShoppingBag aria-hidden="true" />
            </motion.button>
          </>
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.product}>
          <p className={styles.brand}>{brand}</p>
          <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
        </div>
        <div className={styles.prices}>
          <del className={styles.originalPrice}>{originalPrice}</del>
          <p>{price}</p>
        </div>
      </div>
      <span className="sr-only" role="status">{announcement}</span>
    </article>
  );
}
