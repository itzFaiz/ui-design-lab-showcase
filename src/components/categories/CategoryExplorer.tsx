"use client";

import Image from "next/image";
import { ArrowRight, Check, Leaf, Search, ShoppingBasket, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { groceryCategories, type CategoryStyle, type GroceryCategory } from "./category-data";
import styles from "./CategoryExplorer.module.css";

function CategoryIllustration({ category }: { category: GroceryCategory }) {
  const [x, y, width, height] = category.crop;
  const edge = Math.max(width, height);
  return <span className={styles.illustration} aria-hidden="true"><span className={styles.crop} style={{ width: `${width / edge * 100}%`, height: `${height / edge * 100}%` }}>
    <span className={styles.atlas} style={{ width: `${2048 / width * 100}%`, height: `${684 / height * 100}%`, left: `${-x / width * 100}%`, top: `${-y / height * 100}%` }}>
      <Image src="/grocery-category-icons.png" alt="" fill sizes="1100px" unoptimized draggable={false} />
    </span>
  </span></span>;
}

export default function CategoryExplorer({ variant = "arches", categories = groceryCategories, onSelect }: { variant?: CategoryStyle; categories?: GroceryCategory[]; onSelect?: (category: GroceryCategory) => void }) {
  const [selected, setSelected] = useState<GroceryCategory | null>(null);
  const [query, setQuery] = useState("");
  const directory = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLElement>(null);
  const titleId = useId();
  const directoryTitle = useId();
  const results = categories.filter(category => `${category.name} ${category.departments.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));

  function select(category: GroceryCategory, fromDirectory = false) {
    setSelected(category); onSelect?.(category);
    if (fromDirectory) directory.current?.close();
  }

  return <section className={styles.page} data-style={variant} aria-label="Grocery categories">
    <div className={styles.container}>
      <header className={styles.header}><span className={styles.brand}><ShoppingBasket size={24} />daily<span>basket</span><span className={styles.brandDot}>.</span></span><span className={styles.headerNote}><Leaf size={14} />A little fresher, every day.</span></header>
      <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>THE EVERYDAY ESSENTIALS</span><h1>Popular categories</h1></div><button type="button" className={styles.viewAll} onClick={() => { setQuery(""); directory.current?.showModal(); }}>View all<ArrowRight size={16} /></button></div>
      <div className={styles.grid} role="group" aria-label="Popular grocery categories">
        {categories.map(category => <button type="button" key={category.id} className={styles.card} style={{ "--category-color": category.color } as CSSProperties} aria-pressed={selected?.id === category.id} aria-label={`${category.name}, ${category.count} items`} onClick={() => select(category)}>
          <span className={styles.art}><CategoryIllustration category={category} /></span><span className={styles.cardText}><span className={styles.categoryName}>{category.name}</span><span className={styles.count}>{category.count} items</span></span>
          {selected?.id === category.id ? <span className={styles.check}><Check size={13} /></span> : variant === "tiles" && <ArrowRight className={styles.tileArrow} size={17} />}
        </button>)}
      </div>
      <section ref={detail} className={styles.selection} aria-labelledby={titleId}>
        {selected ? <><div className={styles.selectionHeader}><div><span className={styles.eyebrow}>YOUR NEXT STOP</span><h2 id={titleId}>{selected.name}<span>{selected.count} items</span></h2></div><button type="button" aria-label="Clear category selection" title="Clear selection" onClick={() => setSelected(null)}><X size={18} /></button></div><ul className={styles.departments}>{selected.departments.map((department, index) => <li key={department}><span className={styles.departmentNumber}>0{index + 1}</span><span>{department}</span><Leaf size={16} /></li>)}</ul></> : <div className={styles.defaultSelection}><span className={styles.leafMark}><Leaf size={27} /></span><div><h2 id={titleId}>Good things for your everyday.</h2><p>Fresh finds, pantry favorites, and a few little extras.</p></div><span className={styles.collectionCount}>{categories.length}<small>departments</small></span></div>}
      </section>
      <footer className={styles.footer}><span>Fresh food. Thoughtful essentials.</span><span>Sample grocery catalog</span></footer>
    </div>
    <span className="sr-only" role="status">{selected ? `${selected.name} selected, ${selected.count} items` : "All categories"}</span>
    <dialog ref={directory} className={styles.dialog} aria-labelledby={directoryTitle} onClick={event => { if (event.target === event.currentTarget) directory.current?.close(); }}>
      <div className={styles.dialogHeader}><h2 id={directoryTitle}>All categories</h2><button type="button" aria-label="Close category directory" title="Close" onClick={() => directory.current?.close()}><X size={20} /></button></div>
      <div className={styles.search}><Search size={18} /><input type="search" aria-label="Search categories" placeholder="Search categories" value={query} onChange={event => setQuery(event.target.value)} />{query && <button type="button" aria-label="Clear category search" title="Clear search" onClick={() => setQuery("")}><X size={16} /></button>}</div>
      <ul className={styles.directory}>{results.map(category => <li key={category.id}><button type="button" onClick={() => select(category, true)}><span className={styles.directoryArt} style={{ background: category.color }}><CategoryIllustration category={category} /></span><span>{category.name}<small>{category.count} items</small></span>{selected?.id === category.id ? <Check size={17} /> : <ArrowRight size={17} />}</button></li>)}</ul>
      {!results.length && <p className={styles.noResults}>No categories found for &quot;{query}&quot;.</p>}
    </dialog>
  </section>;
}
