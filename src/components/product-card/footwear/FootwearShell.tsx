"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { productHref } from "../product-catalog";
import { useShoeCart } from "../use-product-purchase";
import styles from "./FootwearStore.module.css";

const base = "/product-card/v1";

export function FootwearShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const cart = useShoeCart();
  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.product.price.replace(/[^0-9.]/g, "")) * item.quantity, 0);

  useEffect(() => { if (cartOpen) closeButton.current?.focus(); }, [cartOpen]);
  useEffect(() => { if (!cartOpen) return; const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = previous; }; }, [cartOpen]);

  function closeCart() { setCartOpen(false); cartButton.current?.focus(); }

  return <div className={styles.store}>
    <div className={styles.announcement}>THE EVERYDAY EDIT <span> / </span> FOOTWEAR, RECONSIDERED</div>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <button type="button" className={styles.menuButton} aria-label="Open navigation" onClick={() => setMenuOpen(!menuOpen)}><Menu size={21} /></button>
        <Link href={base} className={styles.wordmark} aria-label="Stride home"><span className={styles.mark}>S</span> STRIDE<span className={styles.wordmarkDot}>.</span></Link>
        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`} aria-label="Store navigation">
          <Link href={base} aria-current={pathname === base ? "page" : undefined} onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href={`${base}/shop`} aria-current={pathname === `${base}/shop` ? "page" : undefined} onClick={() => setMenuOpen(false)}>Shop all</Link>
          <Link href={`${base}#categories`} onClick={() => setMenuOpen(false)}>Categories</Link>
          <Link href={`${base}#story`} onClick={() => setMenuOpen(false)}>Our approach</Link>
        </nav>
        <button ref={cartButton} type="button" className={styles.bagButton} aria-label={`Open cart, ${cart.count} items`} onClick={() => setCartOpen(true)}><ShoppingBag size={19} /><span>Bag</span><b>{cart.count}</b></button>
      </div>
    </header>
    {children}
    <footer className={styles.siteFooter}><div><Link href={base} className={styles.footerBrand}>STRIDE.</Link><p>Good shoes. Better days. Find the pair that feels like yours.</p></div><div><strong>Explore</strong><Link href={`${base}/shop`}>All shoes</Link><Link href={`${base}#categories`}>Categories</Link><Link href={`${base}#story`}>Our approach</Link></div><div><strong>Help</strong><button type="button" onClick={() => setCartOpen(true)}>Your bag</button><Link href={`${base}/checkout`}>Demo checkout</Link></div><div className={styles.footerBottom}><span>STRIDE / UI Design Lab demo</span><span>No real orders or payments are processed.</span></div></footer>
    {cartOpen && <div className={styles.drawerLayer}>
      <button type="button" className={styles.backdrop} aria-label="Close cart" onClick={closeCart} />
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Your bag" onKeyDown={(event) => {
        if (event.key === "Escape") { closeCart(); return; }
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a, button, select"));
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
        <div className={styles.drawerHeader}><div><span>YOUR SELECTION</span><h2>Your bag <small>({cart.count})</small></h2></div><button ref={closeButton} type="button" aria-label="Close cart" title="Close cart" onClick={closeCart}><X size={22} /></button></div>
        {cart.items.length ? <><ul className={styles.cartItems}>{cart.items.map(({ product, quantity, size }) => <li key={product.id}><Link href={productHref(product)} className={styles.cartImage} onClick={() => setCartOpen(false)}><Image src={product.image.src} alt="" fill sizes="90px" unoptimized /></Link><div className={styles.cartItemCopy}><span>{product.brand} / FOOTWEAR</span><Link href={productHref(product)} onClick={() => setCartOpen(false)}>{product.title}</Link><strong>{product.price}</strong><label className={styles.cartSize}>UK size <select value={size} onChange={(event) => cart.setSize(product.id, event.target.value)} aria-label={`UK size for ${product.title}`}><option value="">Choose size</option>{product.sizes?.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><div className={styles.cartStepper} role="group" aria-label={`Quantity for ${product.title}`}><button type="button" aria-label={`Decrease ${product.title} quantity`} onClick={() => cart.setQuantity(product.id, quantity - 1)}><Minus size={15} /></button><output>{quantity}</output><button type="button" aria-label={`Increase ${product.title} quantity`} onClick={() => cart.setQuantity(product.id, quantity + 1)}><Plus size={15} /></button></div></div></li>)}</ul><div className={styles.drawerBottom}><div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><p>Shipping and tax are not calculated in this demo.</p><Link href={`${base}/checkout`} onClick={() => setCartOpen(false)}>Continue to demo checkout <ArrowRight size={17} /></Link><button type="button" onClick={closeCart}>Continue shopping</button></div></> : <div className={styles.emptyBag}><ShoppingBag size={32} strokeWidth={1.3} /><h3>Your bag is empty</h3><p>Start with a pair you&apos;ll reach for every day.</p><Link href={`${base}/shop`} onClick={() => setCartOpen(false)}>Explore the collection <ArrowRight size={16} /></Link></div>}
      </aside>
    </div>}
  </div>;
}
