"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Crown, RotateCcw } from "lucide-react";
import styles from "./DeveloperDesk.module.css";

export type JourneyStep = "project" | "fix" | "build" | "signature";
const steps: JourneyStep[] = ["project", "fix", "build", "signature"];
export function useVisitorJourney() {
  const [done, setDone] = useState<JourneyStep[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const restore = () => {
      try { const saved: unknown = JSON.parse(localStorage.getItem("portfolio-v7-journey") || "[]"); if (Array.isArray(saved)) setDone(steps.filter(step => saved.includes(step))); } catch { /* A new journey starts when storage is unavailable. */ }
      setReady(true);
    };
    restore();
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem("portfolio-v7-journey", JSON.stringify(done)); } catch { /* Progress remains available for this visit. */ } } }, [done, ready]);
  const mark = useCallback((step: JourneyStep) => setDone(previous => previous.includes(step) ? previous : [...previous, step]), []);
  return { done, mark, reset: () => setDone([]), unlocked: done.length === 4 };
}

export function VisitorJourney({ done, onAction, onReset }: { done: JourneyStep[]; onAction: (step: JourneyStep) => void; onReset: () => void }) {
  return <details className={styles.journey}>
    <summary><Crown size={17} /><span>Explorer journey</span><span>{done.length}/4</span></summary>
    <div className={styles.journeySteps}>{steps.map((step, i) => <button type="button" key={step} onClick={() => onAction(step)}><span>{done.includes(step) ? <Check size={16} /> : `0${i + 1}`}</span>{["Explore a project", "Fix the layout", "Ship a sandbox build", "Save a pixel signature"][i]}</button>)}</div>
    <div className={styles.journeyFooter}><span role="status">{done.length === 4 ? "Explorer crown unlocked in avatar accessories." : "Explorer crown / " + (4 - done.length) + " stops to go"}</span><button type="button" onClick={onReset} aria-label="Reset journey" title="Reset journey"><RotateCcw size={16} /></button></div>
  </details>;
}
