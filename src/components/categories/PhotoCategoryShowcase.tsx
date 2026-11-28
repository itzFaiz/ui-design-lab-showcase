"use client";

import Image from "next/image";
import { ArrowRight, Armchair, Check, Search, Wheat, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { bakeryCategories, interiorCategories, type PhotoCategory } from "./photo-category-data";
import styles from "./PhotoCategoryShowcase.module.css";

export type PhotoCategoryTheme = "interiors" | "bakery";

function CategoryArt({ category, theme }: { category: PhotoCategory; theme: PhotoCategoryTheme }) {
  return <span className={styles.artCrop} aria-hidden="true"><span className={styles.atlas} style={{ left: `${-category.tile[0] * 100}%`, top: `${-category.tile[1] * 100}%` }}>
    <Image src={theme === "interiors" ? "/interior-category-cutouts.png" : "/bakery-category-cutouts.png"} alt="" fill unoptimized sizes="900px" loading="eager" draggable={false} />
  </span></span>;
}

export default function PhotoCategoryShowcase({ theme, categories, onSelect }: { theme: PhotoCategoryTheme; categories?: PhotoCategory[]; onSelect?: (category: PhotoCategory) => void }) {
  const items = categories ?? (theme === "interiors" ? interiorCategories : bakeryCategories);
  const [selected, setSelected] = useState<PhotoCategory | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const dialogTitle = useId();
  const visible = items.filter(category => `${category.name} ${category.collections.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(category: PhotoCategory) {
    setSelected(category); onSelect?.(category); dialog.current?.showModal();
  }
  function toggleSearch() {
    setSearchOpen(value => !value); setQuery("");
    if (!searchOpen) requestAnimationFrame(() => searchInput.current?.focus());
  }

  return <section className={styles.page} data-theme={theme} aria-label={theme === "interiors" ? "Home interior categories" : "Bakery categories"}>
    <div className={styles.container}>
      <header className={styles.header}><span className={styles.brand}>{theme === "interiors" ? <><Armchair size={21} />objects<span>for living</span></> : <><Wheat size={20} />crumb & co.</>}</span><button type="button" className={styles.searchToggle} aria-label={searchOpen ? "Close category search" : "Search categories"} title={searchOpen ? "Close search" : "Search categories"} aria-expanded={searchOpen} onClick={toggleSearch}>{searchOpen ? <X size={20} /> : <Search size={20} />}</button></header>
      <div className={styles.heading}><span className={styles.eyebrow}>{theme === "interiors" ? "THOUGHTFULLY CHOSEN OBJECTS" : "FRESHLY BAKED. EVERY DAY."}</span><h1>{theme === "interiors" ? "Shop by category" : "Our Categories"}</h1><p>{theme === "interiors" ? "Considered pieces for every corner of your home." : "Find all your favorite bakery items in one place."}</p></div>
      {searchOpen && <div className={styles.searchField}><Search size={17} /><input ref={searchInput} type="search" aria-label="Search category collection" placeholder="Search categories" value={query} onChange={event => setQuery(event.target.value)} />{query && <button type="button" aria-label="Clear category search" title="Clear search" onClick={() => { setQuery(""); searchInput.current?.focus(); }}><X size={16} /></button>}</div>}
      <div className={styles.grid} role="group" aria-label="Category cards" data-filtered={!!query.trim()}>
        {visible.map(category => <button key={category.id} type="button" className={styles.card} aria-label={`Explore ${category.name}`} aria-pressed={selected?.id === category.id} onClick={() => choose(category)}>
          <span className={styles.copy}><span className={styles.categoryName}>{category.name}</span>{category.description && <span className={styles.description}>{category.description}</span>}{category.offer !== undefined && <span className={styles.offer}>Up To {category.offer}% Off</span>}</span>
          <span className={styles.categoryArt}><CategoryArt category={category} theme={theme} /></span><span className={styles.cardAction}>{selected?.id === category.id ? <Check size={16} /> : <ArrowRight size={16} />}</span>
        </button>)}
      </div>
      {!visible.length && <div className={styles.empty}><Search size={25} /><h2>No categories found.</h2><p>Try a different search.</p><button type="button" onClick={() => setQuery("")}>Clear search</button></div>}
      {theme === "interiors" && <section className={styles.makers} aria-label="Popular makers"><h2>Popular makers</h2><div><span>atelier</span><span>FORMA</span><span>kin.</span><span>vera studio</span></div></section>}
      <footer className={styles.footer}><span>{theme === "interiors" ? "Simple forms. Spaces with character." : "A little sweetness for every occasion."}</span><small>{theme === "interiors" ? "Sample interiors catalog" : "Sample bakery catalog / Illustrative offers"}</small></footer>
    </div>
    <span className="sr-only" role="status">{query ? `${visible.length} categories found` : selected ? `${selected.name} selected` : `${items.length} categories`}</span>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={dialogTitle} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected && <><div className={styles.dialogHeader}><h2 id={dialogTitle}>{selected.name}</h2><button type="button" aria-label="Close category preview" title="Close" onClick={() => dialog.current?.close()}><X size={21} /></button></div><div className={styles.dialogArt}><CategoryArt category={selected} theme={theme} /></div>{selected.description && <p className={styles.dialogDescription}>{selected.description}</p>}<ul className={styles.collections}>{selected.collections.map((collection, index) => <li key={collection}><span>0{index + 1}</span><span>{collection}</span></li>)}</ul><p className={styles.dialogNote}>Sample collection preview{selected.offer !== undefined ? " / Offers are illustrative" : ""}</p></>}
    </dialog>
  </section>;
}
