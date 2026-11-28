"use client";

import Image from "next/image";
import { ArrowRight, Asterisk, Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { rentalCategories, type RentalCategory, type RentalProduct } from "./rental-catalog";
import styles from "./RentalCategoryShowcase.module.css";

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function ProductImage({ product }: { product: RentalProduct }) {
  return <span className={styles.imageCrop}><span className={styles.imageAtlas} style={{ left: `${-product.tile[0] * 100}%`, top: `${-product.tile[1] * 100}%` }}>
    <Image src="/rental-products-v6.png" alt={product.name} fill sizes="(max-width: 600px) 1200px, 1500px" unoptimized draggable={false} />
  </span></span>;
}

function RentalCard({ product, quantity, onChange }: { product: RentalProduct; quantity: number; onChange: (quantity: number) => void }) {
  const add = useRef<HTMLButtonElement>(null);
  const minus = useRef<HTMLButtonElement>(null);
  function change(next: number) {
    onChange(next);
    requestAnimationFrame(() => (next ? minus : add).current?.focus({ preventScroll: true }));
  }
  return <article className={styles.productCard} aria-label={product.name}>
    <div className={styles.productImage}><ProductImage product={product} />{product.bundle && <span className={styles.bundle}>Set of {product.bundle}</span>}</div>
    <div className={styles.productInfo}><h3 title={product.name}>{product.name}</h3><div className={styles.cardBottom}><span>{money(product.price)}</span>
      {quantity ? <div className={styles.counter} role="group" aria-label={`Quantity for ${product.name}`}>
        <button ref={minus} type="button" aria-label={`Decrease ${product.name}`} title="Decrease quantity" onClick={() => change(quantity - 1)}><Minus size={13} /></button>
        <span>{quantity}</span><button type="button" aria-label={`Increase ${product.name}`} title="Increase quantity" disabled={quantity >= 99} onClick={() => change(quantity + 1)}><Plus size={13} /></button>
      </div> : <button ref={add} type="button" className={styles.add} aria-label={`Add ${product.name} to rental bag`} title="Add to rental bag" onClick={() => change(1)}><ShoppingBag size={14} /></button>}
    </div></div>
  </article>;
}

export default function RentalCategoryShowcase({ categories = rentalCategories }: { categories?: RentalCategory[] }) {
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const [all, setAll] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [announcement, setAnnouncement] = useState("");
  const categoryDialog = useRef<HTMLDialogElement>(null);
  const bagDialog = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const productsId = useId();
  const selected = categories.find(category => category.id === activeId) ?? categories[0];
  const products = categories.flatMap(category => category.products);
  const shown = all ? products : selected?.products ?? [];
  const bag = products.filter(product => quantities[product.id] > 0);
  const count = bag.reduce((sum, product) => sum + quantities[product.id], 0);
  const total = bag.reduce((sum, product) => sum + product.price * quantities[product.id], 0);

  function select(category: RentalCategory) {
    setActiveId(category.id); setAll(false);
    setAnnouncement(`${category.name}: ${category.products.length} products`);
    categoryDialog.current?.close();
  }
  function update(product: RentalProduct, quantity: number) {
    setQuantities(current => ({ ...current, [product.id]: quantity }));
    setAnnouncement(quantity ? `${quantity} ${product.name} in your rental bag` : `${product.name} removed from your rental bag`);
  }

  return <section className={styles.page} aria-label="Event rental collection">
    <div className={styles.shell}>
      <aside className={styles.rail} aria-hidden="true"><span>the gathering co.</span><Asterisk size={32} /><small>GOOD COMPANY. GREAT OCCASIONS.</small></aside>
      <div className={styles.content}>
        <header className={styles.header}><div><span className={styles.eyebrow}>THE GATHERING CO. / EVENT RENTALS</span><h1>What&apos;s popular with our customers?</h1></div><div className={styles.headerActions}>
          <button type="button" className={styles.exploreCategories} onClick={() => categoryDialog.current?.showModal()}>Explore all categories<ArrowRight size={13} /></button>
          <button type="button" className={styles.bagButton} aria-label={`Rental bag, ${count} items`} title="Rental bag" onClick={() => bagDialog.current?.showModal()}><ShoppingBag size={18} /><span>{count}</span></button>
        </div></header>
        <div className={styles.categories} role="group" aria-label="Rental categories">
          {categories.map(category => {
            const active = selected?.id === category.id;
            return <div key={category.id} className={styles.category} data-active={active} style={{ "--category-bg": category.color, "--category-ink": category.ink } as CSSProperties}>
              <button type="button" className={styles.categoryButton} aria-pressed={active} aria-controls={productsId} onClick={() => select(category)}><span>{category.name}</span>{active && <Asterisk size={25} />}</button>
              {active && <div className={styles.categoryDetails}><p>{category.description}</p>{category.products[0] && <div className={styles.categoryPhoto}><ProductImage product={category.products[0]} /></div>}</div>}
            </div>;
          })}
        </div>
        <section id={productsId} className={styles.products} aria-label={`${all ? "All" : selected?.name ?? "Featured"} rental products`}>
          <div className={styles.gridHeading}><span className={styles.eyebrow}>{all ? "THE FULL COLLECTION" : `${selected?.name.toUpperCase() ?? "COLLECTION"} / ${shown.length} PIECES`}</span><h2>{all ? <>All our<br />products</> : <>Featured<br />products</>}</h2><Asterisk className={styles.headingStar} size={58} /></div>
          {shown.map(product => <motion.div key={product.id} className={styles.productSlot} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .25 }}><RentalCard product={product} quantity={quantities[product.id] ?? 0} onChange={quantity => update(product, quantity)} /></motion.div>)}
          {!all && <button type="button" className={styles.allProducts} onClick={() => { setAll(true); setAnnouncement(`${products.length} products in all categories`); }}><span>Explore all our products</span><ArrowRight size={23} /></button>}
        </section>
        <footer className={styles.footer}><span>Thoughtfully chosen. Ready for your occasion.</span><small>Demo rental catalog / Prices per event</small></footer>
      </div>
    </div>
    <span className="sr-only" role="status">{announcement}</span>
    <dialog ref={categoryDialog} className={styles.dialog} aria-label="All rental categories" onClick={event => { if (event.target === event.currentTarget) categoryDialog.current?.close(); }}><div className={styles.dialogHeading}><h2>Find your occasion&apos;s essentials.</h2><button type="button" aria-label="Close categories" title="Close" onClick={() => categoryDialog.current?.close()}><X size={21} /></button></div>
      <div className={styles.categoryMenu}>{categories.map(category => <button type="button" key={category.id} onClick={() => select(category)}><span style={{ backgroundColor: category.color }} />{category.name}{selected?.id === category.id ? <Check size={18} /> : <ArrowRight size={18} />}</button>)}</div>
    </dialog>
    <dialog ref={bagDialog} className={styles.dialog} aria-label="Your rental bag" onClick={event => { if (event.target === event.currentTarget) bagDialog.current?.close(); }}><div className={styles.dialogHeading}><h2>Your rental bag <small>({count})</small></h2><button type="button" aria-label="Close rental bag" title="Close" onClick={() => bagDialog.current?.close()}><X size={21} /></button></div>
      {bag.length ? <><ul className={styles.bagList}>{bag.map(product => <li key={product.id}><div className={styles.bagImage}><ProductImage product={product} /></div><div><h3>{product.name}</h3><span>{money(product.price)} / event</span><div className={styles.counter}><button type="button" aria-label={`Decrease bag quantity for ${product.name}`} title="Decrease quantity" onClick={() => update(product, quantities[product.id] - 1)}><Minus size={14} /></button><span>{quantities[product.id]}</span><button type="button" aria-label={`Increase bag quantity for ${product.name}`} title="Increase quantity" disabled={quantities[product.id] >= 99} onClick={() => update(product, quantities[product.id] + 1)}><Plus size={14} /></button></div></div><strong>{money(product.price * quantities[product.id])}</strong></li>)}</ul><div className={styles.bagTotal}><span>Rental subtotal</span><strong>{money(total)}</strong></div><p className={styles.bagNote}>Sample prices. Delivery and availability are not included. No checkout or payment.</p></> : <div className={styles.emptyBag}><ShoppingBag size={36} /><h3>A little room for something lovely.</h3><p>Your rental bag is empty.</p></div>}
    </dialog>
  </section>;
}
