"use client";

import { useEffect, useRef } from "react";

import styles from "./HoneycombRippleBackground.module.css";

const COLUMNS = [5, 6, 7, 8, 9, 8, 7, 6, 5];
const ICONS = [
  "🚀", "🎸", "🤖", "🫶", "🔥", "🕹️", "👾", "✨", "🌴", "🖥️", "💻", "⌨️", "💡", "🕶️", "⚙️", "🍒", "🧙‍♂️", "🎮", "👽", "🌌", "🎧", "🌒", "🌓", "🌔", "🎵", "🎶", "❤️", "🎙️", "📸", "🕰️", "🚀", "🎸", "🤖", "🫶", "🔥", "🕹️", "👾", "✨", "🌴", "🖥️", "💻", "⌨️", "💡", "🕶️", "⚙️", "🍒", "🦄", "📱", "🖨️", "📡", "🔬", "🔭", "🎚️", "🎛️", "🧬", "🔮", "🧲", "🛸", "🪐", "🌠", "👓",
];
const CELLS = COLUMNS.flatMap((count, column) => Array.from({ length: count }, (_, row) => ({ column, row, count })));

export default function HoneycombRippleBackground({ className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const cells = [...container.querySelectorAll(`.${styles.hexagon}`)];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animations = [];
    let disposed = false;

    function ripple(event) {
      if (event.button !== 0 || animations.length || reducedMotion.matches) return;
      if (!(event.target instanceof Element) || !container.parentElement?.contains(event.target)) return;
      if (event.target.closest("button, a, input, select, textarea, [role='button'], [data-slot='dialog-content']")) return;

      const geometry = cells.map((element) => {
        const rect = element.getBoundingClientRect();
        return { element, rect, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      });
      const target = geometry.find(({ rect }) => event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom);
      if (!target) return;
      const distances = geometry.map((cell) => Math.hypot(cell.x - target.x, cell.y - target.y));
      const maxDistance = Math.max(...distances, 1);
      container.dataset.rippling = "true";
      animations = geometry.map(({ element }, index) => element.animate([
        { transform: "scale(1)", backgroundColor: "rgba(218, 231, 228, 0.4)" },
        { transform: "scale(0.87)", backgroundColor: "rgba(226, 126, 97, 0.65)", offset: 0.4 },
        { transform: "scale(1)", backgroundColor: "rgba(218, 231, 228, 0.4)" },
      ], { duration: 650, delay: distances[index] / maxDistance * 420, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }));
      Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
        if (disposed) return;
        animations = [];
        delete container.dataset.rippling;
      });
    }

    window.addEventListener("pointerdown", ripple, { passive: true });
    return () => {
      disposed = true;
      window.removeEventListener("pointerdown", ripple);
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return (
    <div ref={containerRef} className={`${styles.background} ${className}`} aria-hidden="true" data-effect="honeycomb">
      <div className={styles.honeycomb}>
        {CELLS.map(({ column, row, count }, index) => (
          <div key={index} className={styles.hexagon} style={{ "--column": column, "--row": row + (9 - count) / 2 }}>
            <span>{ICONS[index % ICONS.length]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
