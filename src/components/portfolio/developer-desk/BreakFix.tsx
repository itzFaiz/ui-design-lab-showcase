"use client";

import { Bug, Check, Code2, RotateCcw } from "lucide-react";
import { useState } from "react";
import styles from "./DeveloperDesk.module.css";

export function BreakFix({ onSolved }: { onSolved: () => void }) {
  const [fixes, setFixes] = useState({ spacing: false, overflow: false, alignment: false });
  const count = Object.values(fixes).filter(Boolean).length;
  return <section id="layout-break-fix" className={`${styles.panel} ${styles.breakPanel}`} aria-label="Break and fix playground">
    <div className={styles.panelHeading}><span><Bug size={15} />break / fix</span><button type="button" title="Break the layout again" aria-label="Break the layout again" onClick={() => setFixes({ spacing: false, overflow: false, alignment: false })}><RotateCcw size={16} /></button></div>
    <div className={styles.breakTitle}><h2>{count === 3 ? "That's more like it." : "Something's a little off."}</h2><span aria-live="polite">{count}/3 fixed</span></div>
    <div className={styles.brokenPreview} data-spacing={fixes.spacing} data-overflow={fixes.overflow} data-alignment={fixes.alignment}>
      <div className={styles.previewIcon}><Code2 size={18} /></div><div className={styles.brokenCopy}><strong>Feature ready for review</strong><span>feat/thoughtful-little-details-and-unexpected-delight-for-every-screen</span></div><span className={styles.previewCheck}><Check size={17} /></span>
    </div>
    <div className={styles.fixControls}>{(["spacing", "overflow", "alignment"] as const).map(key => <label key={key}><input type="checkbox" checked={fixes[key]} onChange={event => { const next = { ...fixes, [key]: event.target.checked }; setFixes(next); if (Object.values(next).every(Boolean)) onSolved(); }} />{key}</label>)}</div>
    <p className={styles.toolNote}>{count === 3 ? "Clean spacing. No overflow. Everything aligned." : "CSS issues: spacing, overflow, alignment."}</p>
  </section>;
}
