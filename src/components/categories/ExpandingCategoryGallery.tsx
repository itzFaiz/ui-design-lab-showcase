"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Columns3, Layers, Search, X } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./ExpandingCategoryGallery.module.css";

export interface ExpandingCategory {
  id: string;
  name: string;
  count: number;
  tile: [number, number];
  collections: string[];
}

const defaultCategories: ExpandingCategory[] = [
  { id: "decor", name: "Decor", count: 20, tile: [0, 0], collections: ["Natural accents", "Decorative objects", "Plants & planters"] },
  { id: "furniture", name: "Furniture", count: 176, tile: [1, 0], collections: ["Dining chairs", "Lounge furniture", "Tables & storage"] },
  { id: "lighting", name: "Lighting", count: 9, tile: [0, 1], collections: ["Pendant lamps", "Desk lighting", "Sculptural lighting"] },
  { id: "kitchen", name: "Kitchen", count: 37, tile: [1, 1], collections: ["Kitchen spaces", "Countertop essentials", "Dining details"] },
];

function CategoryPhoto({ category }: { category: ExpandingCategory }) {
  return <span className={styles.imageArea}><span className={styles.imageSquare}><span className={styles.atlas} style={{ left: `${-category.tile[0] * 100}%`, top: `${-category.tile[1] * 100}%` }}>
    <Image src="/expanding-category-scenes.png" alt={`${category.name} collection photography`} fill unoptimized sizes="1600px" loading="eager" draggable={false} />
  </span></span></span>;
}

export default function ExpandingCategoryGallery({ categories = defaultCategories, onSelect }: { categories?: ExpandingCategory[]; onSelect?: (category: ExpandingCategory) => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [selected, setSelected] = useState<ExpandingCategory | null>(null);
  const [mode, setMode] = useState<"browse" | "search">("browse");
  const [query, setQuery] = useState("");
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const active = hovered ?? focused ?? pinned;
  const results = categories.filter(category => `${category.name} ${category.collections.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));

  function reset() { setHovered(null); setFocused(null); setPinned(null); }
  function browse(category: ExpandingCategory) { setSelected(category); setMode("browse"); onSelect?.(category); dialog.current?.showModal(); }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Escape"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Escape") { reset(); return; }
    const next = event.key === "Home" ? 0 : event.key === "End" ? categories.length - 1 : (index + (event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1) + categories.length) % categories.length;
    buttons.current[categories[next].id]?.focus();
  }

  return <section className={styles.page} aria-label="Expanding home category gallery">
    <h1 className="sr-only">Home Categories</h1>
    <div className={styles.shell}>
      <aside className={styles.sidebar} aria-label="Gallery tools"><span className={styles.mark}>A.</span><div><Link href="/categories" aria-label="Category gallery" title="All category styles"><Layers size={17} /></Link><button type="button" aria-label="Reset category panels" title="Equal panel view" onClick={reset}><Columns3 size={17} /></button><button type="button" aria-label="Search categories" title="Search" onClick={() => { setMode("search"); setQuery(""); dialog.current?.showModal(); }}><Search size={17} /></button></div></aside>
      <div className={styles.content}>
        <nav className={styles.navigation} aria-label="Category navigation">{categories.map(category => <button type="button" key={category.id} aria-pressed={active === category.id} onClick={() => { setHovered(null); setFocused(null); setPinned(value => value === category.id ? null : category.id); }}>{category.name}</button>)}</nav>
        <div className={styles.galleryRow}><span className={styles.verticalTitle} aria-hidden="true">CATEGORY</span>
          <div className={styles.panels} role="group" aria-label="Expandable category panels" onPointerLeave={() => setHovered(null)}>
            {categories.map((category, index) => <article className={styles.panel} key={category.id} data-active={active === category.id} aria-label={`${category.name} panel`}
              onPointerEnter={event => { if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setHovered(category.id); }}
              onFocusCapture={event => { if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) setFocused(category.id); }}
              onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null); }}>
              <CategoryPhoto category={category} /><span className={styles.shade} />
              <button ref={element => { buttons.current[category.id] = element; }} type="button" className={styles.expandButton} aria-label={`Expand ${category.name}`} aria-expanded={active === category.id} onKeyDown={event => navigate(event, index)} onClick={() => setPinned(value => value === category.id ? null : category.id)}><span className={styles.caption}><strong>{category.name}</strong><span>{category.count} products</span></span></button>
              <button type="button" className={styles.browseButton} aria-label={`Browse ${category.name}`} title={`Browse ${category.name}`} tabIndex={active === category.id ? 0 : -1} onClick={() => browse(category)}><ArrowRight size={20} strokeWidth={1.4} /></button>
            </article>)}
          </div>
        </div>
        <footer className={styles.footer}><span>A / OBJECTS & SPACES</span><span>Sample catalog / {categories.length} departments</span></footer>
      </div>
    </div>
    <span className="sr-only" role="status">{active ? `${categories.find(category => category.id === active)?.name} expanded` : "Equal category panels"}</span>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={dialogTitle} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className={styles.dialogHeading}><h2 id={dialogTitle}>{mode === "search" ? "Find a category" : selected?.name}</h2><button type="button" aria-label="Close category dialog" title="Close" onClick={() => dialog.current?.close()}><X size={21} /></button></div>
      {mode === "search" ? <><label className={styles.searchField}><Search size={18} /><input type="search" aria-label="Search gallery categories" placeholder="Search categories" value={query} onChange={event => setQuery(event.target.value)} /></label><ul className={styles.searchResults}>{results.map(category => <li key={category.id}><button type="button" onClick={() => { reset(); setPinned(category.id); dialog.current?.close(); }}><span>{category.name}<small>{category.count} products</small></span><ArrowRight size={17} /></button></li>)}</ul>{!results.length && <p className={styles.noResults}>No categories found for &quot;{query}&quot;.</p>}</> : selected && <><div className={styles.previewImage}><CategoryPhoto category={selected} /></div><ul className={styles.collections}>{selected.collections.map((collection, index) => <li key={collection}><span>0{index + 1}</span>{collection}</li>)}</ul><p className={styles.previewNote}>{selected.count} products / Illustrative collection</p></>}
    </dialog>
  </section>;
}
