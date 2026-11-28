"use client";

import { useEffect, useRef } from "react";

const CELL_SIZE = 80;
const FADE_DELAY = 500;
const FADE_DURATION = 800;

export default function CanvasGridBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const cells = [];
    let width = 0;
    let height = 0;
    let columns = 0;
    let pixelRatio = 1;
    let frameId = 0;
    let lastFrameTime = 0;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      columns = Math.ceil(width / CELL_SIZE);
      const rows = Math.ceil(height / CELL_SIZE);
      cells.length = 0;

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          cells.push({
            x: column * CELL_SIZE,
            y: row * CELL_SIZE,
            alpha: 0,
            fading: false,
            lastTouched: 0,
          });
        }
      }
    };

    const handlePointerMove = (event) => {
      const column = Math.floor(event.clientX / CELL_SIZE);
      const row = Math.floor(event.clientY / CELL_SIZE);
      const cell = cells[row * columns + column];

      if (cell && cell.alpha === 0) {
        cell.alpha = 1;
        cell.lastTouched = performance.now();
        cell.fading = false;
      }
    };

    const drawGrid = (time) => {
      const delta = lastFrameTime ? Math.min(time - lastFrameTime, 50) : 1000 / 60;
      lastFrameTime = time;
      context.clearRect(0, 0, width, height);

      for (const cell of cells) {
        if (cell.alpha > 0 && !cell.fading && time - cell.lastTouched > FADE_DELAY) {
          cell.fading = true;
        }

        if (cell.fading) {
          cell.alpha = Math.max(0, cell.alpha - delta / FADE_DURATION);
          if (cell.alpha === 0) cell.fading = false;
        }

        if (cell.alpha === 0) continue;

        const centerX = cell.x + CELL_SIZE / 2;
        const centerY = cell.y + CELL_SIZE / 2;
        const gradient = context.createRadialGradient(centerX, centerY, 5, centerX, centerY, CELL_SIZE);
        gradient.addColorStop(0, `rgba(199, 126, 151, ${cell.alpha})`);
        gradient.addColorStop(1, "rgba(199, 126, 151, 0)");

        context.strokeStyle = gradient;
        context.lineWidth = 1.3;
        context.strokeRect(cell.x + 0.5, cell.y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }

      frameId = window.requestAnimationFrame(drawGrid);
    };

    resizeCanvas();
    frameId = window.requestAnimationFrame(drawGrid);
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div className="portfolio-v4-canvas-background" aria-hidden="true">
      <canvas className="portfolio-v4-grid-canvas" ref={canvasRef} />
      <div className="portfolio-v4-canvas-instruction">Move Your Cursor</div>
      <style>{`
        .portfolio-v4-canvas-background {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .portfolio-v4-grid-canvas {
          display: block;
          width: 100%;
          height: 100%;
        }

        .portfolio-v4-canvas-instruction {
          position: absolute;
          top: 1.5rem;
          left: 1.5rem;
          max-width: calc(100vw - 2rem);
          color: rgba(30, 27, 32, 0.68);
          font-size: clamp(0.75rem, 1.1vw, 0.95rem);
          font-weight: 700;
          text-align: center;
          text-transform: uppercase;
          white-space: normal;
          user-select: none;
        }

        @media (max-width: 900px) {
          .portfolio-v4-canvas-instruction {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}