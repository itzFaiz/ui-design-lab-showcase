"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";

import styles from "./ElasticDotsBackground.module.css";

gsap.registerPlugin(Physics2DPlugin);

export default function ElasticDotsBackground({ pullDistance = 70, className = "" }) {
  const containerRef = useRef(null);
  const [{ columns, rows }, setDimensions] = useState({ columns: 11, rows: 11 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    function measure() {
      const style = getComputedStyle(container);
      const size = parseFloat(style.getPropertyValue("--dot-size"));
      const gap = parseFloat(style.getPropertyValue("--dot-gap"));
      const nextColumns = Math.max(1, Math.ceil((container.clientWidth + gap) / (size + gap)));
      const nextRows = Math.max(1, Math.ceil((container.clientHeight + gap) / (size + gap)));
      setDimensions((current) => current.columns === nextColumns && current.rows === nextRows
        ? current : { columns: nextColumns, rows: nextRows });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const cells = [...container.querySelectorAll(`.${styles.cell}`)];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pulled = new Set();
    let centers = [];
    let burst = null;
    let pointerDown = null;
    let lastPointer = null;

    function updatePositions() {
      centers = cells.map((cell) => {
        const rect = cell.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - Number(gsap.getProperty(cell, "x")),
          y: rect.top + rect.height / 2 - Number(gsap.getProperty(cell, "y")),
          radius: rect.width / 2,
        };
      });
    }

    function eligible(event) {
      return event.target instanceof Element && container.parentElement?.contains(event.target) &&
        !event.target.closest("button, a, input, select, textarea, [role='button'], [data-slot='dialog-content']");
    }

    function move(pointer = null) {
      lastPointer = pointer;
      if (burst || reducedMotion.matches) return;
      cells.forEach((cell, index) => {
        const center = centers[index];
        const dx = pointer ? pointer.x - center.x : Infinity;
        const dy = pointer ? pointer.y - center.y : Infinity;
        const distance = Math.hypot(dx, dy);
        if (distance < pullDistance) {
          pulled.add(cell);
          gsap.to(cell, { duration: 0.2, x: dx * distance / pullDistance, y: dy * distance / pullDistance, overwrite: "auto" });
        } else if (pulled.delete(cell)) {
          gsap.to(cell, { duration: 1, x: 0, y: 0, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
        }
      });
    }

    function handlePointerMove(event) {
      move(eligible(event) ? { x: event.clientX, y: event.clientY } : null);
    }

    function handlePointerDown(event) {
      pointerDown = event.button === 0 && eligible(event)
        ? { x: event.clientX, y: event.clientY, id: event.pointerId }
        : null;
    }

    function handlePointerUp(event) {
      const start = pointerDown;
      pointerDown = null;
      if (!start || start.id !== event.pointerId || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
      if (burst || reducedMotion.matches || !eligible(event)) return;
      const index = cells.findIndex((cell, cellIndex) => {
        const center = centers[cellIndex];
        const x = center.x + Number(gsap.getProperty(cell, "x"));
        const y = center.y + Number(gsap.getProperty(cell, "y"));
        return Math.hypot(event.clientX - x, event.clientY - y) <= center.radius + 4;
      });
      if (index < 0) return;
      gsap.killTweensOf(cells);
      gsap.set(cells, { x: 0, y: 0 });
      pulled.clear();
      container.dataset.bursting = "true";
      burst = gsap.to(cells, {
        duration: 1.6,
        physics2D: { velocity: "random(400, 1000)", angle: "random(250, 290)", gravity: 2000 },
        stagger: { grid: [rows, columns], from: index, amount: 0.3 },
        onComplete() { this.timeScale(-1.3); },
        onReverseComplete() {
          burst = null;
          delete container.dataset.bursting;
          gsap.set(cells, { x: 0, y: 0 });
          move(lastPointer);
        },
      });
    }

    function leave() {
      pointerDown = null;
      move();
    }

    function resetMotion() {
      gsap.killTweensOf(cells);
      burst = null;
      pulled.clear();
      gsap.set(cells, { clearProps: "transform" });
      delete container.dataset.bursting;
    }

    const observer = new ResizeObserver(updatePositions);
    observer.observe(container);
    updatePositions();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("scroll", updatePositions, { capture: true, passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    reducedMotion.addEventListener("change", resetMotion);

    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("scroll", updatePositions, true);
      document.documentElement.removeEventListener("pointerleave", leave);
      reducedMotion.removeEventListener("change", resetMotion);
      resetMotion();
    };
  }, [columns, rows, pullDistance]);

  return (
    <div ref={containerRef} className={`${styles.background} ${className}`} aria-hidden="true" data-effect="elastic-dots">
      <div className={styles.grid} style={{ "--columns": columns, "--rows": rows }}>
        {Array.from({ length: rows * columns }, (_, index) => <div key={index} className={styles.cell} data-x={Math.floor(index / columns)} data-y={index % columns} />)}
      </div>
    </div>
  );
}
