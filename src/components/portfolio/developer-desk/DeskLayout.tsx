"use client";

import { Children, Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, GripVertical, RotateCcw, SlidersHorizontal } from "lucide-react";
import styles from "./DeveloperDesk.module.css";

const labels = ["Avatar", "Selected work", "Terminal", "Appearance", "Toolkit", "Build", "Debug"];
const initial = labels.map((_, i) => i);
export function DeskLayout({ children, stage }: { children: ReactNode; stage: string | number }) {
  const [order, setOrder] = useState(initial);
  const [custom, setCustom] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [compact, setCompact] = useState(true);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const dragging = useRef<number | null>(null);
  useEffect(() => {
    const media = matchMedia("(max-width: 700px)");
    const restore = () => {
      setMobile(media.matches);
      try {
        const saved: unknown = JSON.parse(localStorage.getItem("portfolio-v7-layout") || "null");
        if (Array.isArray(saved) && saved.length === 7 && new Set(saved).size === 7 && saved.every(i => Number.isInteger(i) && i >= 0 && i < 7)) { setOrder(saved); setCustom(true); }
      } catch { /* Fall back to the original layout. */ }
    };
    restore();
    const resize = () => setMobile(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const displayed = !custom && mobile ? [1, 0, 2, 3, 4, 5, 6] : order;
  function move(id: number, target: number) {
    const next = [...displayed]; const from = next.indexOf(id);
    next.splice(from, 1); next.splice(target, 0, id);
    setOrder(next); setCustom(true); setStatus(`${labels[id]} moved to position ${target + 1}.`);
    try { localStorage.setItem("portfolio-v7-layout", JSON.stringify(next)); } catch { setStatus("Layout changed for this visit. Storage unavailable."); }
  }
  const nodes = Children.toArray(children);
  return <>
    <div className={styles.deskTools}>
      <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}><SlidersHorizontal size={16} />Arrange desk</button>
      {mobile && <button type="button" aria-expanded={!compact} onClick={() => setCompact(!compact)}>{compact ? "More desk tools" : "Fewer desk tools"}</button>}
    </div>
    {editing && <div className={styles.layoutEditor} aria-label="Desk module order">
      <ol>{displayed.map((id, i) => <li key={id} draggable onDragStart={event => { dragging.current = id; event.dataTransfer.setData("text/plain", String(id)); }} onDragEnd={() => { dragging.current = null; }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (dragging.current !== null) move(dragging.current, i); dragging.current = null; }}>
        <GripVertical size={16} /><span>{labels[id]}</span><button type="button" disabled={i === 0} aria-label={`Move ${labels[id]} up`} title="Move up" onClick={() => move(id, i - 1)}><ArrowUp size={16} /></button><button type="button" disabled={i === 6} aria-label={`Move ${labels[id]} down`} title="Move down" onClick={() => move(id, i + 1)}><ArrowDown size={16} /></button>
      </li>)}</ol>
      <button type="button" onClick={() => { setOrder(initial); setCustom(false); try { localStorage.removeItem("portfolio-v7-layout"); } catch { /* Reset still applies to this visit. */ } setStatus("Original desk order restored."); }}><RotateCcw size={15} />Reset layout</button>
    </div>}
    <span className="sr-only" role="status">{status}</span>
    <div className={styles.desk} data-custom={custom} data-build-stage={stage} data-compact={mobile && compact && !editing}>{displayed.map(id => <Fragment key={id}>{nodes[id]}</Fragment>)}</div>
  </>;
}
