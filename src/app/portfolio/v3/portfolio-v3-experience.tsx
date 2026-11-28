"use client";

import { useRef } from "react";

import Portfolio3DPreloader from "@/components/portfolio/Portfolio3DPreloader";
import CanvasView from "@/components/portfolio/v3/CanvasView";

const sections = [
  {
    eyebrow: "Hero",
    title: "Interactive developer workspace",
    copy: "A scroll-led portfolio shell with a live 3D workstation behind crisp HTML content.",
  },
  {
    eyebrow: "Projects",
    title: "Selected systems in motion",
    copy: "Project markers lift from the desk as the viewer moves deeper through the page.",
  },
  {
    eyebrow: "Contact",
    title: "Open a direct channel",
    copy: "The scene resolves into a contact-ready endpoint without leaving the portfolio flow.",
  },
];

export function PortfolioV3Experience() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  return (
    <main className="portfolio-v3">
      <Portfolio3DPreloader />
      <CanvasView scrollerRef={scrollerRef} />
      <div ref={scrollerRef} className="portfolio-v3-scroll">
        {sections.map((section) => (
          <section key={section.eyebrow} className="portfolio-v3-section">
            <div>
              <p>{section.eyebrow}</p>
              <h1>{section.title}</h1>
              <span>{section.copy}</span>
            </div>
          </section>
        ))}
      </div>

      <style>{`
        .portfolio-v3 {
          position: relative;
          height: 100dvh;
          min-height: 100dvh;
          overflow: hidden;
          isolation: isolate;
          background:
            radial-gradient(circle at 70% 18%, rgba(121, 161, 151, 0.38), transparent 24rem),
            radial-gradient(circle at 18% 74%, rgba(209, 113, 77, 0.26), transparent 22rem),
            linear-gradient(135deg, #efe0c6 0%, #c49a75 52%, #6d5548 100%);
          color: #2d241d;
        }

        .portfolio-v3-canvas {
          position: absolute;
          inset: 0;
          z-index: 0;
          width: 100%;
          height: 100dvh;
          pointer-events: none;
        }

        .portfolio-v3-scroll {
          position: relative;
          z-index: 1;
          height: 100dvh;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          scroll-snap-type: y proximity;
        }

        .portfolio-v3-section {
          display: grid;
          min-height: 100dvh;
          align-items: center;
          scroll-snap-align: start;
          padding: clamp(5rem, 12vh, 8rem) clamp(1rem, 7vw, 6rem);
        }

        .portfolio-v3-section:nth-child(2) {
          justify-items: end;
        }

        .portfolio-v3-section:nth-child(3) {
          align-items: end;
          padding-bottom: clamp(7rem, 14vh, 10rem);
        }

        .portfolio-v3-section > div {
          width: min(31rem, calc(100vw - 2rem));
          border: 1px solid rgba(45, 36, 29, 0.14);
          background: rgba(255, 246, 228, 0.42);
          padding: clamp(1.1rem, 3vw, 2rem);
          box-shadow: 0 24px 80px rgba(62, 42, 29, 0.12);
          backdrop-filter: blur(18px);
        }

        .portfolio-v3-section p {
          margin: 0 0 0.7rem;
          color: rgba(45, 36, 29, 0.62);
          font-size: 0.75rem;
          font-weight: 900;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .portfolio-v3-section h1 {
          margin: 0;
          font-size: clamp(2.8rem, 7vw, 6.6rem);
          font-weight: 950;
          letter-spacing: -0.07em;
          line-height: 0.86;
        }

        .portfolio-v3-section span {
          display: block;
          margin-top: 1rem;
          max-width: 26rem;
          color: rgba(45, 36, 29, 0.72);
          font-size: 1rem;
          font-weight: 650;
          line-height: 1.65;
        }

        @media (max-width: 720px) {
          .portfolio-v3-section {
            align-items: end;
            padding-bottom: 7rem;
          }

          .portfolio-v3-section:nth-child(2) {
            justify-items: start;
          }

          .portfolio-v3-section > div {
            padding: 1rem;
          }
        }
      `}</style>
    </main>
  );
}
