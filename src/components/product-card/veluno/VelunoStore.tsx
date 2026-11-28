"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, Menu, Minus, Plus, Search, ShoppingBag, ShoppingCart, X } from "lucide-react";
import styles from "./VelunoStore.module.css";

type Product = { id: string; name: string; category: string; price: number; cell: number; description: string };

const categories = [
  { name: "Smartphones", cell: 0 }, { name: "Smart TVs", cell: 1 }, { name: "Watches", cell: 2 },
  { name: "Drones", cell: 3 }, { name: "Headphones", cell: 4 }, { name: "Laptops", cell: 5 },
  { name: "Cameras", cell: 6 }, { name: "Refrigerators", cell: 7 }, { name: "Gaming Consoles", cell: 8 },
  { name: "Tablets", cell: 9 },
];

const products: Product[] = [
  { id: "phone", name: "Arc Phone 16", category: "Smartphones", price: 849, cell: 0, description: "A refined everyday phone with an immersive display and all-day battery." },
  { id: "watch", name: "Orbit Watch 6", category: "Watches", price: 499, cell: 2, description: "The essentials on your wrist, crafted in polished stainless steel." },
  { id: "camera", name: "Frame X Camera", category: "Cameras", price: 1199, cell: 6, description: "Create vivid memories with precise optics and intuitive controls." },
  { id: "laptop", name: "AirBook M2", category: "Laptops", price: 899, cell: 5, description: "Portable performance in a beautifully slim aluminum body." },
  { id: "headphones", name: "SonicWave", category: "Headphones", price: 99.99, cell: 4, description: "Balanced audio, smooth vocals, and all-day comfort for uninterrupted listening." },
  { id: "tv", name: "Vision Smart TV", category: "Smart TVs", price: 1299, cell: 1, description: "A spectacular picture in a clean, edge-to-edge design." },
  { id: "drone", name: "Aero Mini Drone", category: "Drones", price: 679, cell: 3, description: "A new perspective, made effortless with steady aerial capture." },
  { id: "fridge", name: "Silverline Fridge", category: "Refrigerators", price: 1099, cell: 7, description: "Thoughtful storage and quiet cooling for the modern kitchen." },
  { id: "gaming", name: "Realm VR Kit", category: "Gaming Consoles", price: 449, cell: 8, description: "Step into your favorite worlds with immersive comfort." },
  { id: "tablet", name: "ColorTab 11", category: "Tablets", price: 599, cell: 9, description: "A vibrant screen for creating, streaming, and everything between." },
  { id: "display", name: "Ultra HD Display", category: "Smart TVs", price: 749, cell: 10, description: "Brilliant clarity and generous space for work or play." },
  { id: "desktop", name: "Pulse Desktop", category: "Gaming Consoles", price: 1499, cell: 11, description: "Built for demanding games and ambitious ideas." },
];

const highlights = [products[4], products[0], products[3]];
const money = (price: number) => `$${price.toFixed(2)}`;

function ProductArt({ cell, className = "" }: { cell: number; className?: string }) {
  const col = cell % 4;
  const row = Math.floor(cell / 4);
  const x = [1.5, 33.8, 66.2, 98.5][col];
  const y = [2.2, 50, 97.8][row];
  return <span className={`${styles.productArt} ${className}`} aria-hidden="true" style={{ backgroundPosition: `${x}% ${y}%` }} />;
}

export default function VelunoStore() {
  const [featured, setFeatured] = useState(0);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [panel, setPanel] = useState<"basket" | "favorites" | "menu" | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const filtered = useMemo(() => products.filter((p) => (category === "All" || p.category === category) && `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase().trim())), [category, query]);
  const basketCount = Object.values(basket).reduce((sum, value) => sum + value, 0);
  const basketProducts = products.filter((p) => basket[p.id]);
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const current = highlights[featured];
  const add = (id: string) => setBasket((items) => ({ ...items, [id]: (items[id] ?? 0) + 1 }));
  const update = (id: string, change: number) => setBasket((items) => {
    const next = { ...items };
    next[id] = Math.max(0, (next[id] ?? 0) + change);
    if (!next[id]) delete next[id];
    return next;
  });
  const toggleFavorite = (id: string) => setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const selectCategory = (name: string) => { setCategory(name); document.getElementById("veluno-products")?.scrollIntoView({ behavior: "smooth" }); };

  return <div className={styles.store}>
    <section className={styles.hero} id="top">
      <div className={styles.heroPhoto} />
      <header className={styles.header}>
        <a className={styles.logo} href="#top"><span className={styles.logoMark}>✺</span> Veluno</a>
        <nav className={styles.nav} aria-label="Main navigation"><a href="#top">Home</a><a href="#about">About</a><a href="#veluno-products">Shop</a><a href="#new-arrivals">New Arrivals</a><a href="mailto:hello@veluno.example">Contact Us</a></nav>
        <div className={styles.headerActions}>
          <label className={styles.search}><Search size={17} /><input aria-label="Search products" placeholder="Search" value={query} onChange={(event) => { setQuery(event.target.value); if (event.target.value) document.getElementById("veluno-products")?.scrollIntoView({ behavior: "smooth" }); }} /></label>
          <button type="button" className={styles.roundButton} aria-label={`Favorites, ${favorites.length} items`} onClick={() => setPanel("favorites")}><Heart size={17} /></button>
          <button type="button" className={styles.roundButton} aria-label={`Basket, ${basketCount} items`} onClick={() => setPanel("basket")}><ShoppingBag size={17} />{basketCount > 0 && <small>{basketCount}</small>}</button>
          <button type="button" className={`${styles.roundButton} ${styles.mobileMenu}`} aria-label="Open menu" onClick={() => setPanel("menu")}><Menu size={19} /></button>
        </div>
      </header>
      <div className={styles.heroCopy}><span className={styles.heroKicker}>THE ART OF SOUND</span><h1>Felt It All.<br />Hear Beyond.</h1><p>Experience powerful sound, refined design, and seamless performance crafted to enhance every moment of your day.</p><a href="#veluno-products" onClick={() => setCategory("Headphones")}>Shop Now <ArrowRight size={15} /></a></div>
      <div className={styles.heroProducts} aria-label="Featured products">
        <button className={styles.featureCard} type="button" onClick={() => setSelected(current)}><span className={styles.featureImage}><ProductArt cell={current.cell} /></span><span className={styles.featureText}><strong>{current.name}</strong><span>{current.description}</span><b>{money(current.price)}</b></span></button>
        <button className={styles.featurePeek} type="button" aria-label={`Next featured: ${highlights[(featured + 1) % highlights.length].name}`} onClick={() => setFeatured((featured + 1) % highlights.length)}><ProductArt cell={highlights[(featured + 1) % highlights.length].cell} /></button>
        <div className={styles.heroArrows}><button type="button" aria-label="Previous featured product" onClick={() => setFeatured((featured + highlights.length - 1) % highlights.length)}><ArrowLeft size={18} /></button><button type="button" aria-label="Next featured product" onClick={() => setFeatured((featured + 1) % highlights.length)}><ArrowRight size={18} /></button></div>
      </div>
    </section>

    <section className={styles.categories} id="categories"><div className={styles.sectionHead}><h2>Shop By Category</h2><button type="button" onClick={() => selectCategory("All")}>View All <ArrowRight size={16} /></button></div><div className={styles.categoryGrid}>{categories.map((item) => <button key={item.name} type="button" className={styles.categoryItem} onClick={() => selectCategory(item.name)}><span className={styles.categoryCircle}><ProductArt cell={item.cell} /></span><strong>{item.name}</strong></button>)}</div></section>

    <section className={styles.promo} id="about"><div><span>NEW GENERATION TECHNOLOGY</span><h2>Good design. Better every day.</h2><p>Discover carefully chosen tech that feels right at home in your world.</p><a href="#veluno-products">Explore collection <ArrowRight size={17} /></a></div><ProductArt cell={0} /></section>

    <section className={styles.productsSection} id="veluno-products"><div className={styles.sectionHead}><div><span className={styles.overline}>CURATED FOR YOU</span><h2>{category === "All" ? "Best Picks For You" : category}</h2></div><button type="button" onClick={() => { setCategory("All"); setQuery(""); }}>View All <ArrowRight size={16} /></button></div><div className={styles.filterRow}><button type="button" aria-pressed={category === "All"} onClick={() => setCategory("All")}>All</button>{["Smartphones", "Headphones", "Laptops", "Cameras", "Watches"].map((name) => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div>{filtered.length ? <div className={styles.productGrid}>{filtered.slice(0, 8).map((p) => <article className={styles.productTile} key={p.id}><button type="button" className={styles.tileImage} aria-label={`View ${p.name}`} onClick={() => setSelected(p)}><ProductArt cell={p.cell} /></button><button type="button" className={styles.favorite} aria-label={`${favorites.includes(p.id) ? "Remove" : "Add"} ${p.name} ${favorites.includes(p.id) ? "from" : "to"} favorites`} aria-pressed={favorites.includes(p.id)} onClick={() => toggleFavorite(p.id)}><Heart size={17} fill={favorites.includes(p.id) ? "currentColor" : "none"} /></button><div className={styles.tileMeta}><div><span>{p.category}</span><h3>{p.name}</h3><strong>{money(p.price)}</strong></div><button type="button" aria-label={`Add ${p.name} to basket`} onClick={() => add(p.id)}><ShoppingCart size={17} /></button></div></article>)}</div> : <div className={styles.empty}>No products match your search. <button type="button" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button></div>}</section>

    <section className={styles.trending} id="new-arrivals"><div className={styles.sectionHead}><div><span className={styles.overline}>WHAT&apos;S NEW</span><h2>Top Trending</h2></div><a href="#veluno-products">Explore all <ArrowRight size={16} /></a></div><div className={styles.trendGrid}>{[products[3], products[2], products[7]].map((p) => <button type="button" key={p.id} className={styles.trendCard} onClick={() => setSelected(p)}><span><ProductArt cell={p.cell} /></span><strong>{p.name}</strong><small>{p.category} · {money(p.price)}</small></button>)}</div></section>
    <section className={styles.phoneStrip}><div><span className={styles.overline}>MADE FOR MORE</span><h2>Prime Phones</h2><p>Extraordinary design, everyday possibilities.</p><button type="button" onClick={() => selectCategory("Smartphones")}>Explore phones <ArrowRight size={16} /></button></div><div><ProductArt cell={0} /><ProductArt cell={9} /><ProductArt cell={2} /></div></section>
    <footer className={styles.footer}><a className={styles.logo} href="#top"><span className={styles.logoMark}>✺</span> Veluno</a><span>Considered technology for every day.</span><a href="#top">Back to top ↑</a></footer>

    {selected && <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className={styles.quickView} role="dialog" aria-modal="true" aria-label={selected.name}><button type="button" className={styles.close} aria-label="Close product details" onClick={() => setSelected(null)}><X size={20} /></button><div className={styles.quickImage}><ProductArt cell={selected.cell} /></div><div className={styles.quickCopy}><span>{selected.category}</span><h2>{selected.name}</h2><p>{selected.description}</p><strong>{money(selected.price)}</strong><button type="button" onClick={() => { add(selected.id); setSelected(null); setPanel("basket"); }}><ShoppingBag size={18} /> Add to basket</button></div></section></div>}
    {panel && <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}><aside className={styles.drawer} role="dialog" aria-modal="true" aria-label={panel === "basket" ? "Your basket" : panel === "favorites" ? "Your favorites" : "Menu"}><header><h2>{panel === "basket" ? "Your basket" : panel === "favorites" ? "Favorites" : "Menu"}</h2><button type="button" aria-label="Close panel" onClick={() => setPanel(null)}><X size={20} /></button></header>{panel === "menu" ? <nav className={styles.drawerNav}><a href="#top" onClick={() => setPanel(null)}>Home</a><a href="#categories" onClick={() => setPanel(null)}>Categories</a><a href="#veluno-products" onClick={() => setPanel(null)}>Shop</a><a href="#new-arrivals" onClick={() => setPanel(null)}>New Arrivals</a></nav> : <><div className={styles.drawerItems}>{(panel === "basket" ? basketProducts : favoriteProducts).length ? (panel === "basket" ? basketProducts : favoriteProducts).map((p) => <div key={p.id} className={styles.drawerItem}><span><ProductArt cell={p.cell} /></span><div><strong>{p.name}</strong><small>{money(p.price)}</small>{panel === "basket" ? <div className={styles.stepper}><button type="button" aria-label={`Remove one ${p.name}`} onClick={() => update(p.id, -1)}><Minus size={14} /></button><output>{basket[p.id]}</output><button type="button" aria-label={`Add one ${p.name}`} onClick={() => update(p.id, 1)}><Plus size={14} /></button></div> : <button type="button" className={styles.inlineAction} onClick={() => { add(p.id); setPanel("basket"); }}>Add to basket</button>}</div></div>) : <p className={styles.drawerEmpty}>{panel === "basket" ? "Your basket is empty." : "No favorites yet."}</p>}</div>{panel === "basket" && <div className={styles.drawerTotal}><span>Subtotal</span><strong>{money(basketProducts.reduce((sum, p) => sum + p.price * basket[p.id], 0))}</strong><small>Demo storefront · checkout is not connected.</small></div>}</>}</aside></div>}
  </div>;
}
