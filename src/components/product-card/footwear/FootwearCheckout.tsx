"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useShoeCart } from "../use-product-purchase";
import styles from "./FootwearStore.module.css";

export function FootwearCheckout() {
  const cart = useShoeCart();
  const [placed, setPlaced] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.product.price.slice(1)) * item.quantity, 0);

  function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity() || !cart.items.length) return;
    if (cart.items.some((item) => !item.size)) {
      setSizeError(true);
      document.querySelector<HTMLSelectElement>("[data-checkout-size=missing]")?.focus();
      return;
    }
    cart.items.forEach(({ product }) => cart.setQuantity(product.id, 0));
    setPlaced(true);
  }

  if (placed) return <main className={`${styles.container} ${styles.confirmation}`}><CheckCircle2 size={42} /><h1>Demo order complete.</h1><p>Your bag has been cleared. No payment was taken and no order was sent to a seller.</p><Link className={styles.primaryLink} href="/product-card/v1/shop">Explore more shoes <ArrowRight size={17} /></Link></main>;
  if (!cart.items.length) return <main className={`${styles.container} ${styles.checkoutEmpty}`}><span className={styles.eyebrow}>CHECKOUT</span><h1>Your bag is empty.</h1><p>Pick a pair to try the full storefront flow. This checkout is a front-end demo with no payment processing.</p><Link className={styles.primaryLink} href="/product-card/v1/shop">Back to shoes <ArrowRight size={17} /></Link></main>;

  return <main className={`${styles.container} ${styles.checkout}`}><div><nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/product-card/v1/shop">Shop</Link><span>/</span><span aria-current="page">Demo checkout</span></nav><h1>Checkout</h1><p className={styles.checkoutIntro}>One last step in the demo shopping journey.</p><div className={styles.checkoutNote}>This is a UI demo. Do not enter real personal information. No payment is collected or order submitted.</div><form onSubmit={placeOrder}><h2>Contact details</h2><div className={styles.formGrid}><label className={styles.field}>First name<input name="firstName" autoComplete="off" required maxLength={50} placeholder="Alex" /></label><label className={styles.field}>Last name<input name="lastName" autoComplete="off" required maxLength={50} placeholder="Taylor" /></label></div><label className={styles.field}>Email<input name="email" type="email" autoComplete="off" required placeholder="alex@example.com" /></label><h2>Delivery preview</h2><div className={styles.formGrid}><label className={styles.field}>City<input name="city" autoComplete="off" required placeholder="Your city" /></label><label className={styles.field}>Country<input name="country" autoComplete="off" required placeholder="Your country" /></label></div><button className={styles.placeOrder} type="submit">Complete demo order <ArrowRight size={16} /></button><Link className={styles.textLink} href="/product-card/v1/shop"><ArrowLeft size={15} /> Continue shopping</Link></form></div><aside className={styles.orderSummary} aria-label="Order summary"><h2>Order summary</h2><ul>{cart.items.map(({ product, quantity, size }) => <li key={product.id}><span>{product.title} × {quantity}<label className={styles.cartSize}>UK size <select value={size} data-checkout-size={size ? undefined : "missing"} onChange={(event) => { cart.setSize(product.id, event.target.value); setSizeError(false); }} aria-label={`UK size for ${product.title}`}><option value="">Choose size</option>{product.sizes?.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></span><strong>${(Number(product.price.slice(1)) * quantity).toFixed(2)}</strong></li>)}</ul>{sizeError && <p className={styles.sizeError} role="alert">Choose a UK size for every pair before completing the demo order.</p>}<div className={styles.summaryTotal}><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><p>Shipping, tax, and payment are intentionally not included in this demo.</p></aside></main>;
}
