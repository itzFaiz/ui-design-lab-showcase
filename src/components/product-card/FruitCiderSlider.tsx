"use client";

import { AnimatePresence, motion } from "motion/react";
import { Grape, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./FruitCiderSlider.module.css";

export interface CiderFlavor {
  id: string;
  name: string;
  color: string;
  spriteColumn: number;
}

const defaultFlavors: CiderFlavor[] = [
  { id: "exotic", name: "Exotic", color: "#a80fe0", spriteColumn: 0 },
  { id: "apple", name: "Apple", color: "#c0274e", spriteColumn: 1 },
  { id: "pear", name: "Pear", color: "#79ad50", spriteColumn: 2 },
];

export default function FruitCiderSlider({ flavors = defaultFlavors, autoPlayInterval = 5500 }: { flavors?: CiderFlavor[]; autoPlayInterval?: number }) {
  const items = flavors.length ? flavors : defaultFlavors;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [panel, setPanel] = useState<"products" | "about" | null>(null);
  const startX = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [reduced, setReduced] = useState(false);
  const index = ((step % items.length) + items.length) % items.length;
  const flavor = items[index];
  const duration = reduced ? 0 : 0.95;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || reduced || focused || panel || busy || items.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setStep(value => value + 1);
    }, autoPlayInterval);
    return () => window.clearInterval(timer);
  }, [playing, reduced, focused, panel, busy, items.length, autoPlayInterval, step]);

  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);

  const advance = (direction = 1) => { if (!busy && items.length > 1) setStep(value => value + direction); };

  return (
    <motion.section className={styles.scene} animate={{ backgroundColor: flavor.color }} transition={{ duration }} aria-label="Francisco fruit cider collection" aria-roledescription="carousel"
      onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      onKeyDown={event => {
        if (panel) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); advance(event.key === "ArrowRight" ? 1 : -1); }
      }}>
      <header className={styles.header}>
        <button className={styles.brand} type="button" onClick={() => setPanel("about")} aria-label="About Francisco"><Grape size={32} strokeWidth={2.4} /><span>FRANCISCO<small>ORIGINAL</small></span></button>
        <nav className={styles.nav} aria-label="Brand navigation">
          <button type="button" onClick={() => setPanel("products")}>Products</button>
          <button type="button" onClick={() => setPanel("about")}>About</button>
          <a href="mailto:hello@francisco.example">Contact</a>
          <a href="mailto:partners@francisco.example">Partnership</a>
        </nav>
        <button className={styles.collection} type="button" onClick={() => setPanel("products")}>Explore flavors</button>
      </header>

      <div className={styles.stage} tabIndex={0} aria-label="Flavor slider. Use left and right arrow keys to change flavor."
        onPointerDown={event => { startX.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerUp={event => { if (startX.current !== null && Math.abs(event.clientX - startX.current) > 40) advance(event.clientX < startX.current ? 1 : -1); startX.current = null; }}
        onPointerCancel={() => { startX.current = null; }}>
        <AnimatePresence initial={false}>
          <motion.h1 key={flavor.id} className={styles.flavorName} initial={{ opacity: 0, y: reduced ? 0 : 80 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -80 }} transition={{ duration: duration * 0.7 }}>{flavor.name}</motion.h1>
        </AnimatePresence>
        <div className={styles.shadow} aria-hidden="true" />
        <AnimatePresence initial={false}>
          <motion.div key={step} className={styles.orbit} aria-hidden="true" initial={{ rotate: reduced ? 0 : -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: reduced ? 0 : 90, opacity: 0 }} transition={{ duration, ease: [0.22, 1, 0.36, 1] }}>
            {[0, 1, 2, 3].map(position => <div key={position} className={`${styles.fruitPosition} ${styles[`fruit${position}`]}`}><span className={`${styles.fruit} ${styles[flavor.id] || ""}`} style={{ "--column": flavor.spriteColumn } as CSSProperties} /></div>)}
          </motion.div>
        </AnimatePresence>
        <motion.div className={styles.canAssembly} animate={{ rotate: reduced ? 0 : [0, -7, 5, 0], y: reduced ? 0 : [0, -15, 0] }} key={step} transition={{ duration }} onAnimationStart={() => setBusy(true)} onAnimationComplete={() => setBusy(false)}>
          <span className={styles.can} style={{ "--can-x": `${((150 + flavor.spriteColumn * 480) / 1261) * 100}%` } as CSSProperties} role="img" aria-label={`Francisco ${flavor.name} fruit cider can`} />
        </motion.div>
      </div>

      <footer className={styles.footer}>
        <div className={styles.dots} aria-label="Choose flavor">{items.map((item, i) => <button key={item.id} type="button" aria-label={`Show ${item.name}`} title={item.name} aria-current={index === i ? "true" : undefined} disabled={busy} onClick={() => setStep(value => value + ((i - index + items.length) % items.length))}><span /></button>)}</div>
        <button type="button" className={styles.slideButton} disabled={busy} onClick={() => advance()}>Click to slide</button>
        <button type="button" className={styles.playButton} disabled={!!reduced} aria-label={playing ? "Pause rotation" : "Start rotation"} title={playing ? "Pause rotation" : "Start rotation"} onClick={() => setPlaying(value => !value)}>{playing && !reduced ? <Pause size={17} /> : <Play size={17} />}</button>
      </footer>
      <p className="sr-only" aria-live={playing && !focused ? "off" : "polite"}>{flavor.name} fruit cider</p>

      <dialog ref={dialog} className={styles.dialog} onClose={() => setPanel(null)} onClick={event => { if (event.target === event.currentTarget) setPanel(null); }}>
        <div className={styles.dialogHeading}><h2>{panel === "products" ? "The collection" : "Francisco Original"}</h2><button type="button" aria-label="Close" onClick={() => setPanel(null)}><X size={20} /></button></div>
        {panel === "products" ? <div className={styles.flavorList}>{items.map((item, i) => <button type="button" key={item.id} aria-pressed={index === i} onClick={() => { setStep(value => value + ((i - index + items.length) % items.length)); setPanel(null); }}><span style={{ backgroundColor: item.color }} />{item.name}<small>{index === i ? "Selected" : "View flavor"}</small></button>)}</div> : <p>Fruit cider. Three bold flavors: Exotic Mix, Sweet Apple, and Green Pear.</p>}
      </dialog>
    </motion.section>
  );
}
