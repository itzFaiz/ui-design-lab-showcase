"use client";

import { useRef } from "react";

import Portfolio3DPreloader from "@/components/portfolio/Portfolio3DPreloader";
import FluidCanvas from "@/components/portfolio/v5/FluidCanvas";

const panels = [
  {
    eyebrow: "Glassmorphic Fluids",
    title: "Developer systems with motion, light, and polish.",
    copy: "A full-bleed portfolio surface where luminous 3D forms respond to scroll behind crisp frosted-glass content.",
  },
  {
    eyebrow: "Selected Work",
    title: "Interfaces that feel alive without losing focus.",
    copy: "Dashboards, marketplaces, visual tools, and interactive frontend systems built with careful detail.",
  },
  {
    eyebrow: "Contact",
    title: "Let’s shape the next product layer.",
    copy: "Available for modern web apps, design engineering, and high-touch interactive prototypes.",
  },
];

export function PortfolioV5Experience() {
  const scrollerRef = useRef(null);

  return (
    <main className="portfolio-v5">
      <Portfolio3DPreloader />
      <FluidCanvas scrollerRef={scrollerRef} />

      <div ref={scrollerRef} className="portfolio-v5-scroll">
        {panels.map((panel, index) => (
          <section key={panel.eyebrow} className="portfolio-v5-panel">
            <article className="portfolio-v5-glass backdrop-blur-xl bg-white/10 border border-white/20">
              <p>{panel.eyebrow}</p>
              <h1>{panel.title}</h1>
              <span>{panel.copy}</span>
              <strong>{String(index + 1).padStart(2, "0")}</strong>
            </article>
          </section>
        ))}
      </div>

      <style>{`
        .portfolio-v5 {
          position: relative;
          height: 100dvh;
          min-height: 100dvh;
          overflow: hidden;
          isolation: isolate;
          background: #05020b;
          color: #fff7ff;
        }

        .portfolio-v5-scroll {
          position: relative;
          z-index: 1;
          height: 100dvh;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scroll-snap-type: y proximity;
        }

        .portfolio-v5-panel {
          display: grid;
          min-height: 100dvh;
          align-items: center;
          padding: clamp(1rem, 5vw, 5rem);
          scroll-snap-align: start;
        }

        .portfolio-v5-panel:nth-child(2) {
          justify-items: end;
        }

        .portfolio-v5-panel:nth-child(3) {
          align-items: end;
          padding-bottom: clamp(5rem, 12vh, 8rem);
        }

        .portfolio-v5-glass {
          position: relative;
          width: min(43rem, calc(100vw - 2rem));
          min-height: 22rem;
          border-radius: 28px;
          padding: clamp(1.25rem, 4vw, 3rem);
          box-shadow:
            0 30px 120px rgba(255, 0, 127, 0.18),
            inset 0 1px 0 rgba(255, 255, 255, 0.28);
          overflow: hidden;
        }

        .portfolio-v5-glass::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(135deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.04)),
            radial-gradient(circle at 20% 0%, rgba(255, 255, 255, 0.24), transparent 18rem);
          pointer-events: none;
        }

        .portfolio-v5-glass > * {
          position: relative;
          z-index: 1;
        }

        .portfolio-v5-glass p {
          margin: 0 0 0.9rem;
          color: rgba(255, 247, 255, 0.72);
          font-size: 0.78rem;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .portfolio-v5-glass h1 {
          margin: 0;
          max-width: 11ch;
          font-size: clamp(2.8rem, 7vw, 7.2rem);
          font-weight: 950;
          letter-spacing: 0;
          line-height: 0.88;
        }

        .portfolio-v5-glass span {
          display: block;
          margin-top: 1.1rem;
          max-width: 31rem;
          color: rgba(255, 247, 255, 0.78);
          font-size: clamp(0.98rem, 1.35vw, 1.14rem);
          font-weight: 650;
          line-height: 1.72;
        }

        .portfolio-v5-glass strong {
          position: absolute;
          right: clamp(1.25rem, 3vw, 2.4rem);
          bottom: clamp(1rem, 2.5vw, 2rem);
          color: rgba(255, 255, 255, 0.2);
          font-size: clamp(3rem, 9vw, 8rem);
          font-weight: 950;
          line-height: 0.8;
        }

        @media (max-width: 760px) {
          .portfolio-v5-panel,
          .portfolio-v5-panel:nth-child(2),
          .portfolio-v5-panel:nth-child(3) {
            align-items: end;
            justify-items: start;
            padding: 1rem 1rem 6rem;
          }

          .portfolio-v5-glass {
            min-height: 20rem;
            border-radius: 22px;
          }
        }
      `}</style>
    </main>
  );
}
