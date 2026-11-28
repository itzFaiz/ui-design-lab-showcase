"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { PortfolioDesktop } from "./PortfolioDesktop";
import { PortfolioNavigation } from "./PortfolioNavigation";
import { SequenceCanvas, type SequenceCanvasHandle } from "./SequenceCanvas";

gsap.registerPlugin(ScrollTrigger);

export const TOTAL_FRAMES = 16;
const FRAME_EXTENSION = "png";
const SEQUENCE_PATH = "/portfolio/3d-developer/sequence";
const FALLBACK_SRC = "/portfolio/3d-developer/fallback.png";
const SHOW_DEBUG = true;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function getScrollDistance() {
  if (window.innerWidth < 720) return 1550;
  if (window.innerWidth < 1024) return 2050;
  return 2500;
}

export function WorkstationSequence() {
  const experienceRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const debugRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<SequenceCanvasHandle>(null);
  const wheelStatsRef = useRef({
    document: 0,
    lastDefaultPrevented: false,
    lastDeltaY: 0,
    scroller: 0,
    target: "",
    window: 0,
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [enteredDesktop, setEnteredDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const experience = experienceRef.current;
    const scroller = scrollContainerRef.current;
    const section = sectionRef.current;
    if (!experience || !scroller || !section) return;

    const playhead = { frame: 0 };
    let tween: gsap.core.Tween | undefined;
    const updateHandoff = (progress: number) => {
      const overlayOpacity = clamp(1 - smoothstep(0.72, 0.9, progress));
      const desktopOpacity = smoothstep(0.9, 0.965, progress);
      const canvasOpacity = clamp(1 - smoothstep(0.955, 1, progress));
      section.dataset.sequenceProgress = progress.toFixed(3);
      section.dataset.sequenceFrame = String(Math.round(playhead.frame) + 1);
      const stats = sequenceRef.current?.getDebugStats();

      if (overlayRef.current) {
        overlayRef.current.style.opacity = overlayOpacity.toFixed(3);
        overlayRef.current.style.pointerEvents = overlayOpacity > 0.2 ? "auto" : "none";
      }

      if (desktopRef.current) {
        desktopRef.current.style.opacity = desktopOpacity.toFixed(3);
        desktopRef.current.style.pointerEvents = desktopOpacity > 0.96 ? "auto" : "none";
      }

      if (canvasLayerRef.current) {
        canvasLayerRef.current.style.opacity = canvasOpacity.toFixed(3);
      }

      if (debugRef.current) {
        const drawnName = stats?.drawnSrc.split("/").pop() || "loading";
        debugRef.current.textContent = [
          `WHEEL WINDOW: ${wheelStatsRef.current.window}`,
          `WHEEL DOCUMENT: ${wheelStatsRef.current.document}`,
          `WHEEL SCROLLER: ${wheelStatsRef.current.scroller}`,
          `DELTA Y: ${Math.round(wheelStatsRef.current.lastDeltaY)}`,
          `DEFAULT PREVENTED: ${wheelStatsRef.current.lastDefaultPrevented}`,
          `SCROLLER TOP: ${Math.round(scroller.scrollTop)}`,
          `SCROLL HEIGHT: ${scroller.scrollHeight}`,
          `CLIENT HEIGHT: ${scroller.clientHeight}`,
          `PROGRESS: ${Math.round(progress * 100)}%`,
          `FRAME: ${String(Math.round(playhead.frame) + 1).padStart(2, "0")} / ${TOTAL_FRAMES}`,
          `REQUESTED: ${String((stats?.requestedFrame ?? 0) + 1).padStart(2, "0")}`,
          `DRAWN: ${drawnName}`,
          `LOADED: ${stats?.loadedCount ?? 0} / ${TOTAL_FRAMES}`,
          `TARGET: ${wheelStatsRef.current.target}`,
        ].join("\n");
      }
    };

    const context = gsap.context(() => {

      tween = gsap.to(playhead, {
        frame: TOTAL_FRAMES - 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          scroller,
          start: "top top",
          end: () => `+=${getScrollDistance()}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          markers: SHOW_DEBUG,
          onRefresh: (self) => {
            const frame = Math.round(self.progress * (TOTAL_FRAMES - 1));
            playhead.frame = frame;
            sequenceRef.current?.renderFrame(frame);
            updateHandoff(self.progress);
          },
          onUpdate: (self) => {
            const frame = Math.round(self.progress * (TOTAL_FRAMES - 1));
            playhead.frame = frame;
            sequenceRef.current?.renderFrame(frame);
            updateHandoff(self.progress);
          },
        },
      });
    }, section);

    const describeTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return "unknown";
      const id = target.id ? `#${target.id}` : "";
      const className =
        typeof target.className === "string" && target.className
          ? `.${target.className.trim().replace(/\s+/g, ".")}`
          : "";
      return `${target.tagName.toLowerCase()}${id}${className}`;
    };

    const updateTargetFromPoint = () => {
      wheelStatsRef.current.target = describeTarget(
        document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
      );
    };

    const onWindowWheel = (event: WheelEvent) => {
      wheelStatsRef.current.window += 1;
      wheelStatsRef.current.lastDeltaY = event.deltaY;
      wheelStatsRef.current.lastDefaultPrevented = event.defaultPrevented;
      updateTargetFromPoint();
      updateHandoff(tween?.scrollTrigger?.progress ?? 0);
    };

    const onDocumentWheel = (event: WheelEvent) => {
      wheelStatsRef.current.document += 1;
      wheelStatsRef.current.lastDeltaY = event.deltaY;
      wheelStatsRef.current.lastDefaultPrevented = event.defaultPrevented;
      updateTargetFromPoint();
      updateHandoff(tween?.scrollTrigger?.progress ?? 0);
    };

    const onScrollerWheel = (event: WheelEvent) => {
      wheelStatsRef.current.scroller += 1;
      wheelStatsRef.current.lastDeltaY = event.deltaY;
      wheelStatsRef.current.lastDefaultPrevented = event.defaultPrevented;
      updateTargetFromPoint();
      updateHandoff(tween?.scrollTrigger?.progress ?? 0);
    };

    const onExperienceWheel = (event: WheelEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".fixed.bottom-4")) return;

      event.preventDefault();
      scroller.scrollTop += event.deltaY;
      wheelStatsRef.current.lastDefaultPrevented = event.defaultPrevented;
      updateTargetFromPoint();
      ScrollTrigger.update();
    };

    window.addEventListener("wheel", onWindowWheel, { passive: true });
    document.addEventListener("wheel", onDocumentWheel, { passive: true });
    scroller.addEventListener("wheel", onScrollerWheel, { passive: true });
    experience.addEventListener("wheel", onExperienceWheel, { capture: true, passive: false });
    updateTargetFromPoint();
    sequenceRef.current?.renderFrame(0);
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      window.removeEventListener("wheel", onWindowWheel);
      document.removeEventListener("wheel", onDocumentWheel);
      scroller.removeEventListener("wheel", onScrollerWheel);
      experience.removeEventListener("wheel", onExperienceWheel, { capture: true });
      tween?.scrollTrigger?.kill();
      tween?.kill();
      context.revert();
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <main className="developer-sequence-page reduced-motion-page">
        <section className="reduced-motion-hero">
          {!enteredDesktop ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- Reduced-motion mode intentionally uses the static exported fallback. */}
              <img src={FALLBACK_SRC} alt="Warm 3D developer workstation" />
              <div className="reduced-motion-panel">
                <p>Reduced motion</p>
                <h1>Developer Workstation</h1>
                <button type="button" onClick={() => setEnteredDesktop(true)}>
                  Enter Portfolio
                </button>
              </div>
            </>
          ) : (
            <PortfolioDesktop />
          )}
        </section>
        <WorkstationSequenceStyles />
      </main>
    );
  }

  return (
    <main ref={experienceRef} className="developer-sequence-page">
      <div ref={scrollContainerRef} className="portfolio-scroller">
        <section ref={sectionRef} id="workstation-sequence" className="workstation-sequence">
          <div ref={desktopRef} className="desktop-handoff-layer">
            <PortfolioDesktop />
          </div>

          <div ref={canvasLayerRef} className="canvas-sequence-layer">
            <SequenceCanvas
              ref={sequenceRef}
              basePath={SEQUENCE_PATH}
              extension={FRAME_EXTENSION}
              fallbackSrc={FALLBACK_SRC}
              totalFrames={TOTAL_FRAMES}
              onFirstFrameReady={() => ScrollTrigger.refresh()}
            />
          </div>

          <div ref={overlayRef} className="sequence-overlay">
            <PortfolioNavigation />
          </div>

          {SHOW_DEBUG ? <div ref={debugRef} className="sequence-debug" /> : null}
        </section>
      </div>
      <WorkstationSequenceStyles />
    </main>
  );
}

function WorkstationSequenceStyles() {
  return (
    <style>{`
      .developer-sequence-page {
        position: fixed;
        inset: 0;
        z-index: 40;
        height: 100dvh;
        width: 100%;
        background:
          radial-gradient(circle at 30% 22%, rgba(255, 238, 201, 0.8), transparent 32rem),
          linear-gradient(135deg, #ead8bd 0%, #ccad8e 50%, #9b755a 100%);
        color: #2f241d;
        overflow: hidden;
        pointer-events: auto;
        touch-action: pan-y;
      }

      .portfolio-scroller {
        height: 100dvh;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
      }

      .portfolio-scroller::-webkit-scrollbar {
        width: 10px;
      }

      .portfolio-scroller::-webkit-scrollbar-track {
        background: rgba(47, 36, 29, 0.1);
      }

      .portfolio-scroller::-webkit-scrollbar-thumb {
        background: rgba(47, 36, 29, 0.32);
        border: 2px solid rgba(232, 211, 184, 0.8);
        border-radius: 999px;
      }

      .reduced-motion-page {
        min-height: 100vh;
        height: auto;
        overflow-x: clip;
      }

      .workstation-sequence,
      .reduced-motion-hero {
        position: relative;
        min-height: 100dvh;
        overflow: hidden;
        isolation: isolate;
      }

      .canvas-sequence-layer,
      .desktop-handoff-layer,
      .sequence-overlay,
      .warm-first-paint {
        position: absolute;
        inset: 0;
      }

      .canvas-sequence-layer {
        z-index: 2;
        background:
          radial-gradient(circle at 32% 24%, rgba(255, 244, 220, 0.75), transparent 30rem),
          #dcc3a8;
        will-change: opacity;
      }

      .sequence-canvas,
      .sequence-canvas canvas {
        display: block;
        width: 100%;
        height: 100%;
      }

      .sequence-canvas {
        position: relative;
        background: #dcc3a8;
      }

      .sequence-fallback,
      .sequence-canvas canvas {
        position: absolute;
        inset: 0;
      }

      .sequence-fallback {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .desktop-handoff-layer {
        z-index: 1;
        opacity: 0;
        pointer-events: none;
        will-change: opacity;
      }

      .sequence-overlay {
        z-index: 3;
        pointer-events: auto;
        transition: opacity 120ms linear;
      }

      .sequence-nav {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 6;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.95rem clamp(1rem, 4vw, 3.5rem);
        color: #2f241d;
      }

      .sequence-brand {
        display: inline-flex;
        align-items: center;
        gap: 0.8rem;
        color: inherit;
        font-size: 0.74rem;
        font-weight: 950;
        letter-spacing: 0.18em;
        text-decoration: none;
        white-space: nowrap;
      }

      .sequence-brand span {
        display: grid;
        width: 2.1rem;
        height: 2.1rem;
        place-items: center;
        border: 1px solid rgba(47, 36, 29, 0.24);
        background: rgba(255, 247, 234, 0.48);
        box-shadow: 0 12px 30px rgba(83, 54, 35, 0.12);
      }

      .sequence-nav nav {
        display: flex;
        gap: 0.45rem;
      }

      .sequence-nav nav a {
        border: 1px solid rgba(47, 36, 29, 0.16);
        background: rgba(255, 247, 234, 0.38);
        padding: 0.58rem 0.78rem;
        color: inherit;
        font-size: 0.68rem;
        font-weight: 900;
        letter-spacing: 0.1em;
        text-decoration: none;
        text-transform: uppercase;
        white-space: nowrap;
        backdrop-filter: blur(12px);
      }

      .sequence-hero-copy {
        position: fixed;
        left: clamp(1rem, 5vw, 4.5rem);
        bottom: clamp(5rem, 9vh, 7rem);
        z-index: 6;
        max-width: 19rem;
        color: #2a211b;
        pointer-events: none;
        text-shadow: 0 1px 18px rgba(255, 236, 204, 0.58);
      }

      .sequence-hero-copy h1 {
        margin: 0;
        font-size: clamp(2.2rem, 3vw, 3.7rem);
        font-weight: 950;
        line-height: 0.88;
        letter-spacing: -0.06em;
      }

      .sequence-hero-copy p {
        margin: 0.85rem 0 0;
        color: rgba(47, 36, 29, 0.64);
        font-size: 0.95rem;
        font-weight: 800;
      }

      .sequence-debug {
        position: fixed;
        top: 4.3rem;
        left: 1rem;
        z-index: 80;
        border: 1px solid rgba(47, 36, 29, 0.18);
        background: rgba(255, 247, 234, 0.82);
        padding: 0.55rem 0.7rem;
        color: #2f241d;
        font-family: var(--font-geist-mono), monospace;
        font-size: 0.72rem;
        white-space: pre;
      }

      .portfolio-desktop-shell {
        position: relative;
        min-height: 100vh;
        overflow: hidden;
        background:
          radial-gradient(circle at 66% 38%, rgba(148, 181, 182, 0.42), transparent 22rem),
          radial-gradient(circle at 32% 72%, rgba(225, 128, 86, 0.24), transparent 25rem),
          linear-gradient(135deg, #e8d3b8 0%, #c99d7a 48%, #80614e 100%);
        color: #2b211b;
      }

      .portfolio-desktop-shell::before {
        content: "";
        position: absolute;
        inset: 8vh 8vw;
        border: 1px solid rgba(255, 247, 234, 0.22);
        background:
          linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px);
        background-size: 52px 52px;
        mask-image: radial-gradient(circle at 50% 50%, black, transparent 72%);
        opacity: 0.62;
      }

      .desktop-topbar {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1rem clamp(1rem, 4vw, 3rem);
        border-bottom: 1px solid rgba(47, 36, 29, 0.12);
        background: rgba(255, 247, 234, 0.28);
        backdrop-filter: blur(18px);
        font-size: 0.78rem;
        font-weight: 900;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      .desktop-topbar div {
        display: flex;
        align-items: center;
        gap: 0.7rem;
      }

      .desktop-welcome {
        position: relative;
        z-index: 2;
        width: min(36rem, calc(100vw - 2rem));
        margin: clamp(5rem, 12vh, 8rem) 0 0 clamp(1rem, 7vw, 6rem);
      }

      .desktop-welcome p,
      .desktop-app small,
      .desktop-music span {
        color: rgba(43, 33, 27, 0.62);
        font-size: 0.78rem;
        font-weight: 850;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      .desktop-welcome h2 {
        margin: 0.55rem 0;
        font-size: clamp(3.1rem, 8vw, 8rem);
        font-weight: 950;
        line-height: 0.85;
        letter-spacing: -0.07em;
      }

      .desktop-welcome span {
        display: block;
        max-width: 31rem;
        color: rgba(43, 33, 27, 0.72);
        font-size: 1rem;
        font-weight: 650;
        line-height: 1.7;
      }

      .desktop-app-grid {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: repeat(5, minmax(6.5rem, 9rem));
        gap: 1rem;
        margin: clamp(2rem, 6vh, 4rem) clamp(1rem, 7vw, 6rem) 0;
      }

      .desktop-app {
        display: grid;
        min-height: 9.4rem;
        align-content: start;
        justify-items: start;
        gap: 0.55rem;
        border: 1px solid rgba(47, 36, 29, 0.13);
        background: rgba(255, 247, 234, 0.35);
        padding: 0.95rem;
        color: inherit;
        text-align: left;
        box-shadow: 0 22px 70px rgba(68, 43, 29, 0.11);
        backdrop-filter: blur(16px);
        transition: transform 180ms ease, background 180ms ease, border-color 180ms ease;
      }

      .desktop-app:hover {
        transform: translateY(-5px);
        border-color: rgba(47, 36, 29, 0.26);
        background: rgba(255, 247, 234, 0.52);
      }

      .desktop-app span {
        display: grid;
        width: 3.2rem;
        height: 3.2rem;
        place-items: center;
        background: #2f4145;
        color: #c7e0dc;
        box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1);
      }

      .desktop-app-featured {
        background: linear-gradient(145deg, rgba(255, 247, 234, 0.62), rgba(139, 177, 176, 0.42));
        border-color: rgba(47, 36, 29, 0.28);
      }

      .desktop-app-featured span {
        background: #c96f4b;
        color: #fff3e3;
      }

      .desktop-app strong {
        font-size: 0.95rem;
        font-weight: 950;
      }

      .desktop-music {
        position: absolute;
        right: clamp(1rem, 5vw, 4rem);
        bottom: clamp(5rem, 10vh, 7rem);
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 0.85rem;
        width: min(19rem, calc(100vw - 2rem));
        border: 1px solid rgba(47, 36, 29, 0.13);
        background: rgba(255, 247, 234, 0.4);
        padding: 1rem;
        box-shadow: 0 22px 70px rgba(68, 43, 29, 0.12);
        backdrop-filter: blur(16px);
      }

      .desktop-music > svg {
        color: #c96f4b;
      }

      .desktop-music strong,
      .desktop-music span {
        display: block;
      }

      .reduced-motion-hero > img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .reduced-motion-panel {
        position: absolute;
        left: clamp(1rem, 6vw, 5rem);
        bottom: clamp(5rem, 10vh, 7rem);
        z-index: 2;
        max-width: 24rem;
        color: #2f241d;
      }

      .reduced-motion-panel p {
        margin: 0 0 0.7rem;
        font-size: 0.78rem;
        font-weight: 900;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }

      .reduced-motion-panel h1 {
        margin: 0;
        font-size: clamp(2.8rem, 8vw, 6rem);
        font-weight: 950;
        line-height: 0.86;
        letter-spacing: -0.07em;
      }

      .reduced-motion-panel button {
        margin-top: 1.4rem;
        border: 1px solid rgba(47, 36, 29, 0.18);
        background: #2f241d;
        padding: 0.9rem 1.05rem;
        color: #fff4e4;
        font-weight: 900;
      }

      @media (max-width: 900px) {
        .sequence-nav {
          align-items: flex-start;
        }

        .sequence-nav nav {
          max-width: 10rem;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .desktop-app-grid {
          grid-template-columns: repeat(3, minmax(6.25rem, 1fr));
        }
      }

      @media (max-width: 640px) {
        .sequence-fallback {
          object-position: 74% 50%;
        }

        .sequence-brand {
          max-width: 14rem;
          overflow: hidden;
          letter-spacing: 0.12em;
        }

        .sequence-nav nav {
          display: none;
        }

        .sequence-hero-copy {
          bottom: 6.2rem;
        }

        .sequence-hero-copy h1 {
          font-size: 2.1rem;
        }

        .desktop-welcome {
          margin-top: 5.5rem;
        }

        .desktop-app-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          margin-bottom: 10rem;
        }

        .desktop-app {
          min-height: 8.4rem;
          padding: 0.8rem;
        }

        .desktop-music {
          left: 1rem;
          right: 1rem;
          bottom: 4.8rem;
          width: auto;
        }
      }
    `}</style>
  );
}
