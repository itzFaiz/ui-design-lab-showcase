"use client";

import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import styles from "./LivingBentoCategories.module.css";

export interface LivingCategory {
  id: string;
  name: string;
  subtitle: string;
  tile: [number, number];
  position: "living" | "workspace" | "reading" | "outdoor";
  collections: string[];
}

const defaultCategories: LivingCategory[] = [
  { id: "living", name: "Living Spaces", subtitle: "Relax and reconnect", tile: [0, 0], position: "living", collections: ["Soft seating", "Coffee-table moments", "Natural accents"] },
  { id: "workspace", name: "Workspaces", subtitle: "Create and concentrate", tile: [1, 0], position: "workspace", collections: ["Desk essentials", "Comfortable seating", "Light-filled corners"] },
  { id: "reading", name: "Reading Nooks", subtitle: "Pause and unwind", tile: [0, 1], position: "reading", collections: ["Reading chairs", "Warm lighting", "Personal libraries"] },
  { id: "outdoor", name: "Outdoor Living", subtitle: "Gather and grow", tile: [1, 1], position: "outdoor", collections: ["Terrace seating", "Open-air dining", "Garden greenery"] },
];

function SceneImage({ category }: { category: LivingCategory }) {
  return <span className={styles.scene}><span className={styles.photoTile}><span className={styles.sceneAtlas} style={{ left: `${-category.tile[0] * 100}%`, top: `${-category.tile[1] * 100}%` }}>
    <Image src="/living-category-scenes.png" alt={`${category.name} interior inspiration`} fill unoptimized sizes="1800px" loading="eager" draggable={false} />
  </span></span></span>;
}

export default function LivingBentoCategories({ categories = defaultCategories, onSelect }: { categories?: LivingCategory[]; onSelect?: (category: LivingCategory) => void }) {
  const [selected, setSelected] = useState<LivingCategory | null>(null);
  const [slide, setSlide] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const stats = [
    { value: String(categories.length).padStart(2, "0"), label: "Curated categories", text: "Considered spaces. Find a little inspiration for every corner of home." },
    { value: String(categories.reduce((sum, category) => sum + category.collections.length, 0)).padStart(2, "0"), label: "Style directions", text: "Fresh perspectives. Explore thoughtful details across every collection." },
    { value: "01", label: "Make it yours", text: "One home. Countless ways to make everyday moments feel entirely yours." },
  ];

  function select(category: LivingCategory) { setSelected(category); onSelect?.(category); dialog.current?.showModal(); }

  return <section className={styles.page} aria-label="Home and living bento categories">
    <h1 className="sr-only">Spaces for Everyday Living</h1>
    <div className={styles.container}>
      <div className={styles.bento} role="group" aria-label="Living categories">
        {categories.map(category => <button key={category.id} type="button" className={styles.card} data-position={category.position} aria-label={`Explore ${category.name}`} onClick={() => select(category)}>
          <SceneImage category={category} /><span className={styles.shade} /><span className={styles.caption}><strong>{category.name}</strong><span>{category.subtitle}</span></span><span className={styles.arrow} aria-hidden="true"><ArrowRight size={23} strokeWidth={1.3} /></span>
        </button>)}
        <section className={styles.statistics} aria-label="Collection highlights"><div className={styles.statCopy} aria-live="polite" aria-atomic="true"><strong>{stats[slide].value}</strong><p>{stats[slide].text}</p></div><div className={styles.statControls} role="group" aria-label="Choose collection highlight">{stats.map((stat, index) => <button key={stat.label} type="button" aria-label={stat.label} aria-pressed={slide === index} title={stat.label} onClick={() => setSlide(index)}><span /></button>)}</div></section>
      </div>
      <footer className={styles.footer}><span>Spaces for everyday living.</span><span>Sample inspiration collection</span></footer>
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={dialogTitle} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      {selected && <><div className={styles.dialogHeading}><div><h2 id={dialogTitle}>{selected.name}</h2><p>{selected.subtitle}</p></div><button type="button" aria-label="Close living category" title="Close" onClick={() => dialog.current?.close()}><X size={22} /></button></div><div className={styles.dialogImage}><SceneImage category={selected} /></div><ul className={styles.collections}>{selected.collections.map((collection, index) => <li key={collection}><span>0{index + 1}</span>{collection}</li>)}</ul><p className={styles.demoNote}>Illustrative home inspiration / Sample collection</p></>}
    </dialog>
  </section>;
}
