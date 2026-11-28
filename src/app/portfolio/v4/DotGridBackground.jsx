"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Physics2DPlugin } from "gsap/Physics2DPlugin.js";

const PULL_DISTANCE = 70;

gsap.registerPlugin(Physics2DPlugin);

export default function DotGridBackground() {
  const gridRef = useRef(null);
  const burstRef = useRef(() => {});
  const [gridDimensions, setGridDimensions] = useState({ columns: 11, rows: 11 });

  useLayoutEffect(() => {
    const updateGridDimensions = () => {
      setGridDimensions({
        columns: Math.max(1, Math.ceil(window.innerWidth / 36)),
        rows: Math.max(1, Math.ceil(window.innerHeight / 36)),
      });
    };

    updateGridDimensions();
    window.addEventListener("resize", updateGridDimensions);
    return () => window.removeEventListener("resize", updateGridDimensions);
  }, []);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const rows = [...grid.querySelectorAll(".portfolio-v4-dot-row")];
    const cells = [...grid.querySelectorAll(".portfolio-v4-dot")];
    const centers = [];
    const pulledCells = new Set();
    const lastPointer = { clientX: -PULL_DISTANCE, clientY: -PULL_DISTANCE };
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let clicked = false;
    let activeTween;

    const updateCellPositions = () => {
      cells.forEach((cell, index) => {
        const rect = cell.getBoundingClientRect();
        centers[index] = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      });
    };

    const resetPulledCells = () => {
      pulledCells.forEach((cell) => {
        gsap.killTweensOf(cell);
        gsap.to(cell, { duration: 0.8, x: 0, y: 0, ease: "elastic.out(1, 0.3)", overwrite: true });
      });
      pulledCells.clear();
    };

    const handlePointerMove = ({ clientX, clientY }) => {
      lastPointer.clientX = clientX;
      lastPointer.clientY = clientY;
      if (clicked || motionPreference.matches) return;

      cells.forEach((cell, index) => {
        const center = centers[index];
        if (!center) return;

        const diffX = clientX - center.x;
        const diffY = clientY - center.y;
        const distance = Math.hypot(diffX, diffY);

        if (distance < PULL_DISTANCE) {
          pulledCells.add(cell);
          const percent = distance / PULL_DISTANCE;
          gsap.to(cell, {
            duration: 0.2,
            x: diffX * percent,
            y: diffY * percent,
            ease: "power2.out",
            overwrite: "auto",
          });
        } else if (pulledCells.has(cell)) {
          pulledCells.delete(cell);
          gsap.killTweensOf(cell);
          gsap.to(cell, { duration: 0.8, x: 0, y: 0, ease: "elastic.out(1, 0.3)", overwrite: true });
        }
      });
    };

    const burstAt = (x, y) => {
      if (clicked || motionPreference.matches) return;

      clicked = true;
      resetPulledCells();
      const originIndex = centers.reduce((closestIndex, center, index) => {
        const closest = centers[closestIndex];
        return Math.hypot(center.x - x, center.y - y) < Math.hypot(closest.x - x, closest.y - y)
          ? index
          : closestIndex;
      }, 0);

      activeTween?.kill();
      activeTween = gsap.to(cells, {
        duration: 1.6,
        physics2D: {
          velocity: "random(400, 1000)",
          angle: "random(250, 290)",
          gravity: 2000,
        },
        stagger: {
          grid: [rows.length, rows[0].children.length],
          from: originIndex,
          amount: 0.3,
        },
        onComplete() {
          this.timeScale(-1.3);
        },
        onReverseComplete() {
          clicked = false;
          handlePointerMove(lastPointer);
        },
      });
    };

    burstRef.current = burstAt;
    updateCellPositions();
    const handlePointerLeave = (event) => {
      if (event.relatedTarget) return;
      handlePointerMove({ clientX: -PULL_DISTANCE, clientY: -PULL_DISTANCE });
    };
    const handleReducedMotionChange = () => {
      if (motionPreference.matches) resetPulledCells();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerout", handlePointerLeave);
    motionPreference.addEventListener("change", handleReducedMotionChange);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerLeave);
      motionPreference.removeEventListener("change", handleReducedMotionChange);
      activeTween?.kill();
      gsap.killTweensOf(cells);
      burstRef.current = () => {};
    };
  }, [gridDimensions]);

  return (
    <div className="portfolio-v4-dot-background" aria-hidden="true">
      <div className="portfolio-v4-dot-grid" ref={gridRef}>
        {Array.from({ length: gridDimensions.rows }, (_, row) => (
          <div className="portfolio-v4-dot-row" key={row}>
            {Array.from({ length: gridDimensions.columns }, (_, column) => {
              const index = row * gridDimensions.columns + column;
              return (
                <div
                  className="portfolio-v4-dot"
                  data-dot-index={index}
                  key={column}
                  onClick={(event) => {
                    event.stopPropagation();
                    const rect = event.currentTarget.getBoundingClientRect();
                    burstRef.current(rect.left + rect.width / 2, rect.top + rect.height / 2);
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>

      <style>{`
        .portfolio-v4-dot-background {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
          user-select: none;
        }

        .portfolio-v4-dot-grid {
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: repeat(${gridDimensions.columns}, 24px);
          grid-template-rows: repeat(${gridDimensions.rows}, 24px);
          align-content: center;
          justify-content: center;
          gap: 12px;
          -webkit-mask-image: radial-gradient(ellipse 48% 58% at center, rgba(0, 0, 0, 0.06) 0%, rgba(0, 0, 0, 0.2) 68%, #000 100%);
          mask-image: radial-gradient(ellipse 48% 58% at center, rgba(0, 0, 0, 0.06) 0%, rgba(0, 0, 0, 0.2) 68%, #000 100%);
        }

        .portfolio-v4-dot-row {
          display: contents;
        }

        .portfolio-v4-dot {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(115, 79, 84, 0.22);
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), 0 0 0.65rem rgba(189, 135, 142, 0.1);
          pointer-events: auto;
          cursor: pointer;
          will-change: transform;
          transition: background-color 180ms ease, box-shadow 180ms ease;
        }

        .portfolio-v4-dot:hover {
          background: rgba(104, 72, 79, 0.72);
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.55), 0 0 1.2rem rgba(189, 135, 142, 0.4);
        }

        @media (prefers-reduced-motion: reduce) {
          .portfolio-v4-dot {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
