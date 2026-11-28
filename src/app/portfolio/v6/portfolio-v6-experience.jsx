"use client";

import { useRef } from "react";

import Portfolio3DPreloader from "@/components/portfolio/Portfolio3DPreloader";
import FactoryCanvas from "@/components/portfolio/v6/FactoryCanvas";

const stops = [
  {
    eyebrow: "Mechanical Loop",
    title: "Projects delivered with rhythm.",
    copy: "A portfolio flow inspired by isometric production lines, where every scroll advances the system.",
  },
  {
    eyebrow: "Build Line",
    title: "Frontend systems move from idea to release.",
    copy: "Interfaces, dashboards, animation prototypes, and product surfaces assembled with repeatable craft.",
  },
  {
    eyebrow: "Final Stage",
    title: "Bring the next crate to center.",
    copy: "Scroll the line, inspect the work, and start a focused collaboration.",
  },
];

export function PortfolioV6Experience() {
  const scrollerRef = useRef(null);

  return (
    <main className="portfolio-v6">
      <Portfolio3DPreloader />
      <FactoryCanvas scrollerRef={scrollerRef} />

      <div ref={scrollerRef} className="portfolio-v6-scroll">
        {stops.map((stop, index) => (
          <section key={stop.eyebrow} className="portfolio-v6-panel">
            <article>
              <p>{stop.eyebrow}</p>
              <h1>{stop.title}</h1>
              <span>{stop.copy}</span>
              <strong>{String(index + 1).padStart(2, "0")}</strong>
            </article>
          </section>
        ))}
      </div>

      <style>{`
        .portfolio-v6 {
          position: relative;
          height: 100dvh;
          min-height: 100dvh;
          overflow: hidden;
          isolation: isolate;
          background:
            radial-gradient(circle at 78% 18%, rgba(246, 175, 86, 0.25), transparent 24rem),
            radial-gradient(circle at 18% 82%, rgba(75, 130, 147, 0.22), transparent 24rem),
            linear-gradient(135deg, #f4efe4 0%, #d9d2c3 54%, #9ca195 100%);
          color: #26231d;
        }

        .portfolio-v6-scroll {
          position: relative;
          z-index: 1;
          height: 100dvh;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scroll-snap-type: y proximity;
        }

        .portfolio-v6-panel {
          display: grid;
          min-height: 100dvh;
          align-items: center;
          padding: clamp(1rem, 5vw, 5.5rem);
          scroll-snap-align: start;
        }

        .portfolio-v6-panel:nth-child(2) {
          justify-items: end;
        }

        .portfolio-v6-panel:nth-child(3) {
          align-items: end;
          padding-bottom: clamp(5rem, 13vh, 8rem);
        }

        .portfolio-v6-panel article {
          position: relative;
          width: min(34rem, calc(100vw - 2rem));
          border: 1px solid rgba(38, 35, 29, 0.13);
          border-radius: 8px;
          background: rgba(249, 245, 235, 0.7);
          padding: clamp(1.25rem, 3vw, 2.3rem);
          box-shadow: 0 22px 70px rgba(49, 45, 37, 0.14);
          backdrop-filter: blur(14px);
        }

        .portfolio-v6-panel p {
          margin: 0 0 0.8rem;
          color: rgba(38, 35, 29, 0.58);
          font-size: 0.75rem;
          font-weight: 900;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .portfolio-v6-panel h1 {
          margin: 0;
          max-width: 11ch;
          font-size: clamp(2.4rem, 6vw, 6.4rem);
          font-weight: 950;
          letter-spacing: 0;
          line-height: 0.9;
        }

        .portfolio-v6-panel span {
          display: block;
          margin-top: 1rem;
          max-width: 27rem;
          color: rgba(38, 35, 29, 0.7);
          font-size: 1rem;
          font-weight: 650;
          line-height: 1.65;
        }

        .portfolio-v6-panel strong {
          position: absolute;
          right: 1.2rem;
          bottom: 0.85rem;
          color: rgba(38, 35, 29, 0.12);
          font-size: clamp(2.5rem, 8vw, 6rem);
          font-weight: 950;
          line-height: 1;
        }

        @media (max-width: 760px) {
          .portfolio-v6-panel,
          .portfolio-v6-panel:nth-child(2),
          .portfolio-v6-panel:nth-child(3) {
            align-items: end;
            justify-items: start;
            padding: 1rem 1rem 6rem;
          }
        }
      `}</style>
    </main>
  );
}
