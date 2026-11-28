"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import ProductCard from "@/components/product-card/ProductCard";
import styles from "./DeveloperDesk.module.css";

export function PlayableCaseStudy({ index }: { index: number }) {
  const [view, setView] = useState<"preview" | "story">("preview");
  return <div className={styles.caseStudy}>
    <div className={styles.caseTabs} aria-label="Case study view">{(["preview", "story"] as const).map(item => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>{item === "preview" ? "Live preview" : "The story"}</button>)}<Link href={index === 0 ? "/product-card/v3" : "/product-card/v1"}>Full project <ArrowUpRight size={13} /></Link></div>
    {view === "preview" ? index === 0 ? <iframe className={styles.caseFrame} src="/portfolio/v7/demo-matcha" title="Live Matcha Studio demo" /> : <div className={styles.commerceDemo}><ProductCard title="Running Shoes" description="Built for every step." image={{ src: "/product-card-running-shoes.jpg", alt: "Running shoe product photograph" }} /></div> : <div className={styles.caseStory}>
      <section><span>01 / THE PROBLEM</span><h3>{index === 0 ? "Make choosing a flavor feel tangible." : "Keep the cart close, without visual clutter."}</h3><p>{index === 0 ? "A product selector should connect the ingredient, drink, and price in one clear experience." : "Product cards need a fast path from discovery to adding and adjusting an item."}</p></section>
      <section><span>02 / THE DECISIONS</span><h3>{index === 0 ? "One orbit. One focused product." : "Let the shape do the work."}</h3><p>{index === 0 ? "Keep the cup centered, move ingredients on a circular path, and synchronize the syrup color with the active flavor. Support touch and reduced motion." : "Reserve a notch for the initial cart action, then morph it into a full corner that holds the quantity control. Keep favorite state independent."}</p></section>
      <section><span>03 / THE RESULT</span><h3>{index === 0 ? "A selector you can actually explore." : "One card. Two connected states."}</h3><p>{index === 0 ? "The working demo combines flavor changes, carousel gestures, and a cart in a single scene." : "The working component supports adding, incrementing, decrementing, and returning to its original shape at zero."}</p></section>
      <section><span>04 / IMPLEMENTATION EVIDENCE</span><h3>{index === 0 ? "Change the syrup, not the entire drink." : "Derive the shape from the quantity."}</h3><p>Implementation focus: {index === 0 ? "React state, Motion transitions, and a selective SVG color filter." : "Reusable React component, animated silhouette, and quantity control."}</p><p>Constraint: {index === 0 ? "Milk and matcha must retain their original colors as the flavor changes." : "Removing the final item must restore the original notch and a usable cart action."}</p><pre className={styles.evidenceCode}><code>{index === 0 ? 'animate={{ floodColor: selected.syrupColor || selected.accent }}' : 'const expanded = quantity > 0;'}</code></pre><small>Source: src/components/product-card/{index === 0 ? "MatchaSelector.tsx" : "ProductCard.tsx"}</small><p>Engineering takeaway: {index === 0 ? "Masking a specific color range preserves the rest of the product photograph." : "Derived state keeps the quantity and card silhouette synchronized."}</p><p className={styles.toolNote}>Working lab experiment. No measured business outcomes or client attribution are claimed.</p></section>
    </div>}
  </div>;
}
