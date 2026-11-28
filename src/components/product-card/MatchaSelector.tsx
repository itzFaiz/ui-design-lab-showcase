"use client";

import Image from "next/image";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { Bookmark, Cherry, Grape, Heart, LayoutGrid, Leaf, MapPin, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useEffect, useEffectEvent, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import styles from "./MatchaSelector.module.css";

export interface MatchaFlavor {
  id: string;
  name: string;
  ingredientImage: { src: string; alt: string; tile?: [number, number] };
  drinkImage: { src: string; alt: string };
  price: string;
  accent: string;
  syrupColor?: string;
}

export interface MatchaSelectorProps {
  brand?: string;
  headline?: string;
  eyebrow?: string;
  credit?: string;
  locationLabel?: string;
  flavors?: MatchaFlavor[];
  initialIndex?: number;
  motionDuration?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  stageColor?: string;
  frameColor?: string;
  frameInnerColor?: string;
  creamColor?: string;
  textColor?: string;
  onSelect?: (index: number) => void;
  onAdd?: (flavor: MatchaFlavor) => void;
  style?: CSSProperties;
}

const defaultFlavors: MatchaFlavor[] = [
  { id: "strawberry", name: "Strawberry", ingredientImage: { src: "/matcha-ingredients.png", alt: "Strawberry", tile: [0, 0] }, drinkImage: { src: "/matcha-cup.png", alt: "Layered iced berry matcha latte" }, price: "$19.33", accent: "#D9737E", syrupColor: "#D85226" },
  { id: "pure-matcha", name: "Pure Matcha", ingredientImage: { src: "/matcha-ingredients.png", alt: "Fresh tea leaves", tile: [1, 0] }, drinkImage: { src: "/matcha-cup.png", alt: "Layered iced berry matcha latte" }, price: "$17.90", accent: "#8AAE6E", syrupColor: "#7A8B3C" },
  { id: "cranberry", name: "Cranberry", ingredientImage: { src: "/matcha-ingredients.png", alt: "Cranberries", tile: [0, 1] }, drinkImage: { src: "/matcha-cup.png", alt: "Layered iced cranberry matcha latte" }, price: "$19.33", accent: "#C47985", syrupColor: "#7B173C" },
  { id: "cherry", name: "Cherry", ingredientImage: { src: "/matcha-ingredients.png", alt: "Red berries", tile: [0, 1] }, drinkImage: { src: "/matcha-cup.png", alt: "Layered iced berry matcha latte" }, price: "$20.50", accent: "#B8656A", syrupColor: "#AD253A" },
  { id: "raspberry", name: "Raspberry", ingredientImage: { src: "/matcha-ingredients.png", alt: "Purple raspberry", tile: [1, 1] }, drinkImage: { src: "/matcha-cup.png", alt: "Layered iced berry matcha latte" }, price: "$20.10", accent: "#B26A86", syrupColor: "#633A87" },
];

export default function MatchaSelector({
  brand = "lumo", headline = "Choose your matcha tea", eyebrow = "CASE UI/UX", credit = "KRIS ANFALOVA",
  locationLabel = "Shibuya, Tokyo", flavors = defaultFlavors, initialIndex = 2, motionDuration = 0.35,
  autoPlay = true, autoPlayInterval = 3200,
  stageColor = "#A5A15D", frameColor = "#7E8148", frameInnerColor = "#292F1B",
  creamColor = "#F4F0E2", textColor = "#102216", onSelect, onAdd, style,
}: MatchaSelectorProps) {
  const items = flavors.length ? flavors : defaultFlavors;
  const wrap = (index: number) => ((index % items.length) + items.length) % items.length;
  const [index, setIndex] = useState(() => Number.isFinite(initialIndex) ? Math.round(initialIndex) : 0);
  const selectedIndex = wrap(index);
  const selected = items[selectedIndex];
  const [menu, setMenu] = useState(false);
  const [location, setLocation] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [status, setStatus] = useState("");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  // Repeat the flavors around a complete wheel so crossing the last flavor has no seam.
  const wheelCount = items.length * Math.max(1, Math.round(24 / items.length));
  const angleStep = 360 / wheelCount;
  const rotation = useMotionValue(-index * angleStep);
  const wheel = useRef<HTMLDivElement>(null);
  const animation = useRef<{ stop: () => void } | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number; captured: boolean; angle: number; rotation: number; centerX: number; centerY: number } | null>(null);
  const suppressClick = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const syrupFilterId = useId();
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const cartItems = items.map((flavor, i) => ({ flavor, key: `${flavor.id}-${i}`, qty: cart[`${flavor.id}-${i}`] || 0 })).filter((item) => item.qty);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); animation.current?.stop(); }, []);

  function select(next: number, absolute = false) {
    const normalized = wrap(next);
    let delta = normalized - selectedIndex;
    if (delta > items.length / 2) delta -= items.length;
    if (delta < -items.length / 2) delta += items.length;
    const nextIndex = absolute ? next : index + delta;
    setIndex(nextIndex);
    animation.current?.stop();
    if (reducedMotion) rotation.set(-nextIndex * angleStep);
    else animation.current = animate(rotation, -nextIndex * angleStep, { duration: Math.max(0.5, motionDuration), ease: [0.22, 1, 0.36, 1] });
    onSelect?.(normalized);
  }

  const autoAdvance = useEffectEvent(() => select(index + 1, true));

  useEffect(() => {
    if (!autoPlay || hovered || focused || dragging || menu || cartOpen || items.length < 2) return;
    const interval = Number.isFinite(autoPlayInterval) ? Math.max(1000, autoPlayInterval, motionDuration * 1000 + 500) : 3200;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let id: number | undefined;
    const update = () => {
      window.clearInterval(id);
      if (!preference.matches) id = window.setInterval(() => { if (!document.hidden) autoAdvance(); }, interval);
    };
    update();
    preference.addEventListener("change", update);
    return () => { window.clearInterval(id); preference.removeEventListener("change", update); };
  }, [autoPlay, autoPlayInterval, motionDuration, hovered, focused, dragging, menu, cartOpen, items.length, index]);

  function addToCart() {
    const key = `${selected.id}-${selectedIndex}`;
    setCart((previous) => ({ ...previous, [key]: (previous[key] || 0) + 1 }));
    setStatus(`Added ${selected.name}`);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1300);
    onAdd?.(selected);
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const current = pointer.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.captured && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      current.captured = true;
      animation.current?.stop();
      event.currentTarget.setPointerCapture(event.pointerId);
      suppressClick.current = true;
    }
    if (current.captured) {
      const angle = Math.atan2(event.clientX - current.centerX, current.centerY - event.clientY) * 180 / Math.PI;
      const delta = ((angle - current.angle + 540) % 360) - 180;
      rotation.set(current.rotation + delta);
    }
  }

  function endPointer(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const current = pointer.current;
    if (!current || current.id !== event.pointerId) return;
    if (current.captured) select(cancelled ? index : Math.round(-rotation.get() / angleStep), true);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    pointer.current = null;
    setDragging(false);
    if (cancelled) suppressClick.current = false;
  }

  const colors = { "--stage": stageColor, "--frame": frameColor, "--inner": frameInnerColor, "--cream": creamColor, "--ink": textColor, "--accent": selected.accent, ...style } as CSSProperties;

  return (
    <section className={styles.stage} style={colors} aria-label="Matcha flavor selector"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className={styles.credits}><span><Bookmark size={16} fill="currentColor" aria-hidden="true" />{eyebrow}</span><Plus aria-hidden="true" /><span>{credit} <Heart size={16} fill="currentColor" aria-hidden="true" /></span></div>
      <div className={styles.scene}>
        <svg className={styles.filterDefs} aria-hidden="true" focusable="false">
          <defs>
            <filter id={syrupFilterId} colorInterpolationFilters="sRGB">
              {/* Isolate red/magenta syrup pixels without tinting the milk or green matcha. */}
              <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 -4 0 0 -0.35" result="berryMask" />
              <feComposite in="berryMask" in2="SourceAlpha" operator="in" result="syrupMask" />
              <motion.feFlood initial={false} animate={{ floodColor: selected.syrupColor || selected.accent }} transition={{ duration: reducedMotion ? 0 : motionDuration }} result="syrupColor" />
              <feBlend in="syrupColor" in2="SourceGraphic" mode="color" result="tinted" />
              <feComposite in="tinted" in2="syrupMask" operator="in" result="syrup" />
              <feComposite in="SourceGraphic" in2="syrupMask" operator="out" result="unchanged" />
              <feComposite in="syrup" in2="unchanged" operator="arithmetic" k2="1" k3="1" />
            </filter>
          </defs>
        </svg>
        <Image className={styles.landscape} src="/matcha-landscape.png" alt="" fill unoptimized sizes="100vw" priority />
        <header className={styles.header}>
          <strong className={styles.brand}>{brand}</strong>
          <div className={styles.tools}>
            <button type="button" title="Flavors" aria-label="Open flavors menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><LayoutGrid /></button>
            {items.slice(0, 3).map((item, i) => {
              const Icon = [Leaf, Cherry, Grape][i];
              return <button type="button" key={item.id} className={styles.quickFlavor} title={item.name} aria-label={`Choose ${item.name}`} aria-pressed={selectedIndex === i} onClick={() => select(i)}><Icon /></button>;
            })}
            <button type="button" title="Cart" aria-label="Open cart" onClick={() => { setCartOpen(true); dialog.current?.showModal(); }}><ShoppingCart />{count > 0 && <span className={styles.count}>{count}</span>}</button>
          </div>
          <button type="button" title={locationLabel} aria-label="Toggle location" aria-expanded={location} onClick={() => setLocation(!location)}><MapPin /></button>
        </header>
        {location && <div className={styles.location}>{locationLabel}</div>}
        {menu && <div className={styles.menu} aria-label="Flavors">{items.map((item, i) => <button key={`${item.id}-${i}`} type="button" aria-pressed={selectedIndex === i} onClick={() => { select(i); setMenu(false); }}>{item.name}</button>)}</div>}

        <div className={styles.showcase} tabIndex={0} role="region" aria-label="Flavor carousel"
          onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
          onPointerLeave={() => { setHovered(false); if (!pointer.current?.captured) { pointer.current = null; setDragging(false); } }}
          onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); select(index + (event.key === "ArrowRight" ? 1 : -1), true); } }}
          onPointerDown={(event) => {
            if (event.button !== 0 || !wheel.current) return;
            const center = wheel.current.getBoundingClientRect();
            setDragging(true);
            suppressClick.current = false;
            pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, captured: false, centerX: center.x, centerY: center.y, rotation: rotation.get(), angle: Math.atan2(event.clientX - center.x, center.y - event.clientY) * 180 / Math.PI };
          }}
          onPointerMove={movePointer} onPointerUp={(event) => endPointer(event)} onPointerCancel={(event) => endPointer(event, true)}
          onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); suppressClick.current = false; } }}>
          <motion.div ref={wheel} className={styles.orbit} style={{ rotate: rotation }}>
          {Array.from({ length: wheelCount }, (_, wheelIndex) => {
            const itemIndex = wrap(wheelIndex);
            const item = items[itemIndex];
            const slot = ((wheelIndex - index + wheelCount / 2) % wheelCount + wheelCount) % wheelCount - wheelCount / 2;
            const hidden = Math.abs(slot) > 2 || slot === 0;
            return <button key={wheelIndex} type="button" className={styles.ingredient} title={item.name} aria-label={`Select ${item.name}`} aria-hidden={hidden} tabIndex={hidden ? -1 : 0} style={{ "--angle": `${wheelIndex * angleStep}deg`, pointerEvents: hidden ? "none" : undefined } as CSSProperties} onClick={() => select(index + slot, true)}><span className={styles.ingredientImage} style={item.ingredientImage.tile ? { width: "200%", height: "200%", left: `${-100 * item.ingredientImage.tile[0]}%`, top: `${-100 * item.ingredientImage.tile[1]}%` } : undefined}><Image src={item.ingredientImage.src} alt={item.ingredientImage.alt} fill unoptimized sizes="400px" draggable={false} /></span></button>;
          })}
          </motion.div>
          <div className={styles.drink}>
            <AnimatePresence initial={false}>
              <motion.div key={selected.drinkImage.src} className={styles.drinkImage} style={selected.syrupColor ? { "--syrup-filter": `url("#${syrupFilterId}")` } as CSSProperties : undefined} initial={{ opacity: reducedMotion ? 1 : 0, scale: reducedMotion ? 1 : 0.93 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.06 }} transition={{ duration: reducedMotion ? 0 : motionDuration }}>
                <Image src={selected.drinkImage.src} alt={selected.syrupColor ? `${selected.name} matcha latte` : selected.drinkImage.alt} fill unoptimized sizes="300px" draggable={false} />
              </motion.div>
            </AnimatePresence>
            <p className={styles.flavorLabel} aria-live="polite">{selected.name}</p>
          </div>
        </div>
        <div className={styles.price}><span>{selected.price}</span><button type="button" title={`Add ${selected.name} to cart`} aria-label={`Add ${selected.name} to cart`} onClick={addToCart}><ShoppingCart /></button></div>
        <footer className={styles.footer}><h1>{headline}</h1></footer>
        <div className={styles.status} role="status">{status && <span>{status}</span>}</div>
      </div>
      <dialog ref={dialog} className={styles.cart} aria-labelledby="matcha-cart-title" onClose={() => setCartOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const first = buttons[0]; const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
        <div className={styles.cartHeader}><h2 id="matcha-cart-title">Cart</h2><button type="button" title="Close cart" aria-label="Close cart" onClick={() => dialog.current?.close()}><X /></button></div>
        {cartItems.length ? <ul>{cartItems.map(({ flavor, key, qty }) => <li key={key}><span>{flavor.name} &times; {qty}<small>{flavor.price} each</small></span><button type="button" title={`Remove ${flavor.name}`} aria-label={`Remove ${flavor.name}`} onClick={() => setCart((previous) => { const next = { ...previous }; delete next[key]; return next; })}><Trash2 /></button></li>)}</ul> : <p>No flavors added yet.</p>}
        <button type="button" className={styles.clear} disabled={!cartItems.length} onClick={() => setCart({})}><Trash2 size={16} />Clear cart</button>
      </dialog>
    </section>
  );
}
