"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import styles from "./ProductCard.module.css";
import { useProductPurchase } from "./use-product-purchase";

export interface ProductCardProps {
  href?: string;
  purchaseKey?: string;
  image?: { src?: string; alt?: string };
  imageAlt?: string;
  title?: string;
  description?: string;
  price?: string;
  originalPrice?: string;
  badge?: string;
  badgeColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
  heartColor?: string;
  font?: Pick<CSSProperties, "fontFamily" | "fontStyle">;
  initialFavorite?: boolean;
  onFavoriteChange?: (favorite: boolean) => void;
  onAddToCart?: () => void;
  onQuantityChange?: (quantity: number) => void;
  style?: CSSProperties;
}

const DEFAULT_IMAGE = "/product-card-running-shoes.jpg";
const NOTCHED_OUTLINE = "M42 0 H290 Q332 0 332 42 V374 Q332 416 290 416 H300 Q260 416 260 456 V469 Q260 511 218 511 H42 Q0 511 0 469 V42 Q0 0 42 0 Z";
const FULL_OUTLINE = "M42 0 H290 Q332 0 332 42 V374 Q332 416 332 416 H332 Q332 416 332 456 V469 Q332 511 290 511 H42 Q0 511 0 469 V42 Q0 0 42 0 Z";

export default function ProductCard({
  href,
  purchaseKey,
  image,
  imageAlt,
  title = "Nike Running Shoes",
  description = "Lightweight, durable, and built for peak performance every step of the way.",
  price = "$59.99",
  originalPrice,
  badge = "Trending",
  badgeColor = "#27ae60",
  surfaceColor = "#ffffff",
  textColor = "#000000",
  mutedColor = "#7a7a7a",
  heartColor = "#ff4d4f",
  font,
  initialFavorite = true,
  onFavoriteChange,
  onAddToCart,
  onQuantityChange,
  style,
}: ProductCardProps) {
  const { favorite, setFavorite, quantity, setQuantity } = useProductPurchase(purchaseKey, initialFavorite);
  const [announcement, setAnnouncement] = useState("");
  const cartRef = useRef<HTMLButtonElement>(null);
  const increaseRef = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<"cart" | "increase" | null>(null);
  const reducedMotion = useReducedMotion();
  const expanded = quantity > 0;
  const transition = { duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] as const };

  useEffect(() => {
    if (focusTarget.current === "cart") cartRef.current?.focus({ preventScroll: true });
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
    if (next === 0) focusTarget.current = "cart";
    setQuantity(next);
    setAnnouncement(next ? `${title}: ${next} in cart` : `${title} removed from cart`);
    onQuantityChange?.(next);
    if (next > quantity) onAddToCart?.();
  }

  const colors = {
    "--surface": surfaceColor,
    "--text": textColor,
    "--muted": mutedColor,
    "--heart": heartColor,
    "--badge": badgeColor,
    ...font,
    ...style,
  } as CSSProperties;

  return (
    <article className={styles.card} style={colors} data-in-cart={expanded} aria-label={title}>
      <div className={styles.shape}>
        <svg className={styles.surface} viewBox="0 0 332 511" aria-hidden="true">
          <motion.path fill={surfaceColor} initial={false} animate={{ d: expanded ? FULL_OUTLINE : NOTCHED_OUTLINE }} transition={transition} />
        </svg>
        <div className={styles.imageFrame}>
          <Image
            src={image?.src || DEFAULT_IMAGE}
            alt={imageAlt || image?.alt || "Nike running shoes product photo"}
            fill
            sizes="(max-width: 380px) 90vw, 313px"
            unoptimized
            className={styles.image}
          />
          {badge && <span className={styles.badge}>{badge}</span>}
          {href && <Link href={href} className={styles.imageLink} aria-label={`View ${title}`} />}
        </div>
        <div className={styles.details}>
          <div className={styles.heading}>
            <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
            <button
              type="button"
              className={styles.favorite}
              aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
              aria-pressed={favorite}
              title={favorite ? "Remove from favorites" : "Add to favorites"}
              onClick={toggleFavorite}
            >
              <Heart size={16} fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>
          <p className={styles.description}>{description}</p>
        </div>
        <p className={styles.price}><span>{price}</span>{originalPrice && <del>{originalPrice}</del>}</p>
        <motion.div className={styles.cartControl} data-expanded={expanded} layout={!reducedMotion} transition={transition} animate={{ borderRadius: expanded ? 8 : 27 }}>
          {expanded ? (
            <motion.div className={styles.counter} role="group" aria-label={`Quantity for ${title}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>
              <button type="button" aria-label="Decrease quantity" title={quantity === 1 ? "Remove from cart" : "Decrease quantity"} onClick={() => changeQuantity(quantity - 1)}><Minus size={18} aria-hidden="true" /></button>
              <span className={styles.quantityValue} aria-label={`Quantity: ${quantity}`}>
                <AnimatePresence initial={false}>
                  <motion.span key={quantity} initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} aria-hidden="true">{quantity}</motion.span>
                </AnimatePresence>
              </span>
              <button ref={increaseRef} type="button" aria-label="Increase quantity" title="Increase quantity" onClick={() => changeQuantity(quantity + 1)}><Plus size={18} aria-hidden="true" /></button>
            </motion.div>
          ) : (
            <motion.button ref={cartRef} type="button" className={styles.cart} aria-label="Add to cart" title="Add to cart" onClick={() => changeQuantity(1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition}>
              <ShoppingCart size={24} aria-hidden="true" />
            </motion.button>
          )}
        </motion.div>
      </div>
      <span className="sr-only" role="status">{announcement}</span>
    </article>
  );
}
