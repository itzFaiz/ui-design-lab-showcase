"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowLeft, Check, CircleDot, Gamepad2, Grid2X2, Grid3X3, Hexagon, Play, Puzzle, Sparkles } from "lucide-react";

import Portfolio3DPreloader from "@/components/portfolio/Portfolio3DPreloader";
import { DominoClock } from "@/components/portfolio/domino-clock";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import CanvasGridBackground from "./CanvasGridBackground";

const HoneycombRippleBackground = dynamic(() => import("@/components/portfolio/effects/HoneycombRippleBackground"));
const ElasticDotsBackground = dynamic(() => import("@/components/portfolio/effects/ElasticDotsBackground"));

const effects = [
  { id: "grid", title: "Cursor Grid", icon: Grid2X2, component: CanvasGridBackground },
  { id: "honeycomb", title: "Honeycomb Ripple", icon: Hexagon, component: HoneycombRippleBackground },
  { id: "elastic-dots", title: "Elastic Dots", icon: CircleDot, component: ElasticDotsBackground },
];

const JigsawGame = dynamic(() => import("@/components/portfolio/games/JigsawGame"), {
  loading: () => <p className="portfolio-v4-game-loading" role="status">Loading puzzle...</p>,
});

const SudokuGame = dynamic(() => import("@/components/portfolio/games/SudokuGame"), {
  loading: () => <p className="portfolio-v4-game-loading" role="status">Loading Sudoku...</p>,
});

const games = [
  { id: "jigsaw", title: "Jigsaw", description: "Piece by Piece", icon: Puzzle, component: JigsawGame },
  { id: "sudoku", title: "Sudoku", description: "Nine by Nine", icon: Grid3X3, component: SudokuGame },
];

const projects = [
  {
    id: "introduction",
    category: "intro",
    title: "Introduction",
    subtitle: "Your role & focus",
    number: "01",
    tone: "peach",
    className: "card-large-left",
    titleClass: "intro-title",
    details: {
      profileName: "Alex Morgan",
      profileRole: "Frontend & Mobile Developer",
      description: "Hi, I'm Alex Morgan. I design and build thoughtful digital products that feel at home on the web and on mobile.",
      portrait: {
        src: "/alex-morgan-profile.svg",
        alt: "Illustrated sample profile portrait of Alex Morgan",
      },
      items: [
        { label: "Specialty", value: "Frontend architecture, interaction design, and cross-platform apps" },
        { label: "Currently", value: "Open to product teams and select freelance projects" },
      ],
    },
  },
  {
    id: "about",
    category: "profile",
    title: "About",
    subtitle: "Biography",
    number: "02",
    tone: "mint",
    className: "card-medium-top",
    titleClass: "medium-title",
    details: {
      description: "I'm a frontend and mobile developer who turns early product ideas into accessible, production-ready experiences. I care about thoughtful details, reliable performance, and code teams can build on.",
      items: [
        { label: "Based in", value: "Austin, Texas · Open to remote" },
        { label: "Approach", value: "Collaborative, curious, and user-focused" },
      ],
      downloadHref: "/alex-morgan-sample-cv.md",
    },
  },
  {
    id: "skills",
    category: "expertise",
    title: "Skills",
    subtitle: "Tools & core strengths",
    number: "03",
    tone: "mist",
    className: "card-medium-middle",
    titleClass: "medium-title",
    details: {
      description: "A focused toolkit for building accessible interfaces and shipping dependable cross-platform products.",
      items: [
        { label: "Frontend", value: "React · Next.js · TypeScript · CSS" },
        { label: "Mobile", value: "React Native · Expo · iOS · Android" },
        { label: "Quality", value: "Accessibility · Playwright · Jest · Git" },
      ],
    },
  },
  {
    id: "experience",
    category: "career",
    title: "Experience",
    subtitle: "Roles & impact",
    number: "04",
    tone: "lilac",
    className: "card-bottom-left",
    titleClass: "medium-title",
    details: {
      description: "Sample experience showing a path from hands-on interface development to cross-platform product ownership.",
      items: [
        { label: "2023–Present · Brightside Labs", value: "Frontend & Mobile Engineer · Led web and app features; improved onboarding completion by 24%." },
        { label: "2021–2023 · Northstar Digital", value: "Frontend Developer · Built a shared component system used across three products." },
      ],
    },
  },
  {
    id: "projects",
    category: "work",
    title: "Projects",
    subtitle: "Selected case studies",
    number: "05",
    tone: "lavender",
    className: "card-large-right",
    titleClass: "large-title",
    details: {
      description: "Three sample case studies spanning mobile product design, analytics, and commerce.",
      items: [
        { label: "Trailhead · React Native / Expo", value: "A trail-planning app with saved routes, offline checklists, and a clear trip dashboard." },
        { label: "Pulse · Next.js / TypeScript", value: "An analytics workspace that turns noisy product data into actionable team reports." },
        { label: "Kindred Market · React Native", value: "A mobile shopping experience built around discovery, accessible product details, and quick checkout." },
      ],
    },
  },
  {
    id: "proof",
    category: "education",
    title: "Proof",
    subtitle: "Education & certifications",
    number: "06",
    tone: "blush",
    className: "card-small-bottom-left",
    titleClass: "small-title",
    details: {
      description: "Sample academic and professional learning history.",
      items: [
        { label: "B.S. Computer Science · 2021", value: "Westbridge University" },
        { label: "Meta Front-End Developer Certificate · 2022", value: "Professional Certificate" },
        { label: "React Native Foundations · 2023", value: "Mobile development coursework" },
      ],
    },
  },
  {
    id: "contact",
    category: "connect",
    title: "Contact",
    subtitle: "Email & social links",
    number: "07",
    tone: "peach",
    className: "card-small-bottom-middle",
    titleClass: "small-title",
    details: {
      description: "Have a product challenge or a role in mind? I'd be glad to hear about it.",
      items: [
        { label: "Email", value: "alex.morgan@example.com" },
        { label: "GitHub", value: "example.com/alexmorgan-github" },
        { label: "LinkedIn", value: "example.com/alexmorgan-linkedin" },
      ],
    },
  },
];

export function PortfolioV4Experience() {
  const scrollerRef = useRef(null);
  const [expandedProjectId, setExpandedProjectId] = useState(null);
  const [activeGameId, setActiveGameId] = useState(null);
  const [isGamesOpen, setIsGamesOpen] = useState(false);
  const [isEffectsOpen, setIsEffectsOpen] = useState(false);
  const [activeEffectId, setActiveEffectId] = useState("grid");
  const gameLauncherRef = useRef(null);
  const effectsLauncherRef = useRef(null);
  const ActiveEffect = effects.find((effect) => effect.id === activeEffectId).component;
  const activeGame = games.find((game) => game.id === activeGameId);
  const ActiveGame = activeGame?.component;

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = scrollerRef.current?.querySelectorAll(".portfolio-v4-card");
    if (!cards?.length) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, filter: "blur(8px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.65,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "opacity,filter",
        }
      );
    }, scrollerRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    if (!expandedProjectId || isGamesOpen || isEffectsOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setExpandedProjectId(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expandedProjectId, isGamesOpen, isEffectsOpen]);

  return (
    <main className="portfolio-v4" data-active-effect={activeEffectId}>
      <Portfolio3DPreloader />
      <ActiveEffect />
      <div className="portfolio-v4-clock-position">
        <DominoClock />
        <button
          ref={gameLauncherRef}
          type="button"
          className="portfolio-v4-games-button"
          aria-haspopup="dialog"
          onClick={() => {
            setActiveGameId(null);
            setIsGamesOpen(true);
          }}
        >
          <Gamepad2 size={18} aria-hidden="true" />
          Games
        </button>
        <button ref={effectsLauncherRef} type="button" className="portfolio-v4-games-button" aria-haspopup="dialog" onClick={() => setIsEffectsOpen(true)}>
          <Sparkles size={18} aria-hidden="true" />
          Effects
        </button>
      </div>

      <div ref={scrollerRef} className="portfolio-v4-scroll">
        <section className="portfolio-v4-stage">
          <div className="portfolio-v4-grid" aria-label="Portfolio grid">
            {projects.map((project) => (
              <article
                key={project.id}
                data-project-id={project.id}
                className={`portfolio-v4-card tone-${project.tone} ${project.className}${expandedProjectId === project.id ? " is-expanded" : ""}`}
                role="button"
                tabIndex={0}
                aria-expanded={expandedProjectId === project.id}
                aria-label={`${expandedProjectId === project.id ? "Collapse" : "Expand"} ${project.title.replace("\n", " ")}`}
                onClick={() => setExpandedProjectId((currentId) => currentId === project.id ? null : project.id)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setExpandedProjectId((currentId) => currentId === project.id ? null : project.id);
                  }
                }}
              >
                <div className="portfolio-v4-card-top">
                  <span>{project.category}</span>
                  <span>{expandedProjectId === project.id ? "close" : "open"}</span>
                </div>

                {expandedProjectId === project.id && (
                  <div className="portfolio-v4-expanded-content">
                    {project.details.portrait && (
                      <div className="portfolio-v4-profile-header">
                        <div className="portfolio-v4-profile-heading">
                          <p className="portfolio-v4-sample-label">Sample profile · fictional details</p>
                          <h3>{project.details.profileName}</h3>
                          <p>{project.details.profileRole}</p>
                        </div>
                        <Image
                          className="portfolio-v4-profile-image"
                          src={project.details.portrait.src}
                          alt={project.details.portrait.alt}
                          width={640}
                          height={800}
                        />
                      </div>
                    )}

                    <div className="portfolio-v4-expanded-summary">
                      {!project.details.portrait && (
                        <p className="portfolio-v4-sample-label">Sample profile · fictional details</p>
                      )}
                      <p className="portfolio-v4-expanded-description">{project.details.description}</p>
                      {project.details.downloadHref && (
                        <a
                          className="portfolio-v4-download"
                          href={project.details.downloadHref}
                          download
                          onClick={(event) => event.stopPropagation()}
                        >
                          Download sample CV
                        </a>
                      )}
                    </div>

                    <div className="portfolio-v4-expanded-items">
                      {project.details.items.map((item) => (
                        <div className="portfolio-v4-expanded-item" key={item.label}>
                          <h3>{item.label}</h3>
                          <p>{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="portfolio-v4-card-body">
                  <div className="portfolio-v4-card-number">{project.number}</div>
                  <h2 className={project.titleClass}>{project.title}</h2>
                  <p>{project.subtitle}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <Dialog open={isGamesOpen} onOpenChange={setIsGamesOpen}>
        <DialogContent
          className={`portfolio-v4-game-dialog${activeGame ? "" : " is-picker"}`}
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            gameLauncherRef.current?.focus();
          }}
        >
          <div className="portfolio-v4-game-dialog-header">
            {activeGame && (
              <button className="portfolio-v4-game-back" type="button" aria-label="Back to games" title="Back to games" onClick={() => setActiveGameId(null)}>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
            )}
            <DialogTitle className="portfolio-v4-game-dialog-title">{activeGame?.title ?? "Games"}</DialogTitle>
          </div>
          <div className="portfolio-v4-game-scroll">
            {ActiveGame ? <ActiveGame embedded /> : (
              <div className="portfolio-v4-game-options">
                {games.map((game) => (
                  <button key={game.id} type="button" className="portfolio-v4-game-option" onClick={() => setActiveGameId(game.id)}>
                    <game.icon size={22} aria-hidden="true" />
                    <span><strong>{game.title}</strong><small>{game.description}</small></span>
                    <Play size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isEffectsOpen} onOpenChange={setIsEffectsOpen}>
        <DialogContent
          className="portfolio-v4-game-dialog is-picker"
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => event.stopPropagation()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            effectsLauncherRef.current?.focus();
          }}
        >
          <div className="portfolio-v4-game-dialog-header">
            <DialogTitle className="portfolio-v4-game-dialog-title">Effects</DialogTitle>
          </div>
          <div className="portfolio-v4-game-options" role="radiogroup" aria-label="Background effect">
            {effects.map((effect) => (
              <label key={effect.id} className="portfolio-v4-game-option portfolio-v4-effect-option">
                <input type="radio" name="portfolio-v4-effect" value={effect.id} checked={activeEffectId === effect.id} onChange={() => setActiveEffectId(effect.id)} />
                <effect.icon size={22} aria-hidden="true" />
                <span><strong>{effect.title}</strong></span>
                {activeEffectId === effect.id && <span className="portfolio-v4-effect-applied"><Check size={16} aria-hidden="true" />Applied</span>}
              </label>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <style>{`
        .portfolio-v4[data-active-effect="elastic-dots"] .portfolio-v4-card { background-color: #f3efe8; }
        .portfolio-v4[data-active-effect="elastic-dots"] .portfolio-domino-clock-label,
        .portfolio-v4[data-active-effect="elastic-dots"] .portfolio-domino-colon,
        .portfolio-v4[data-active-effect="elastic-dots"] .portfolio-domino-ampm { color: #fffce1; }
        .portfolio-v4-effect-option { position: relative; }
        .portfolio-v4-effect-option input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
        .portfolio-v4-effect-option:has(input:checked) { border-color: #31534a; background: #fff; }
        .portfolio-v4-effect-option:has(input:focus-visible) { outline: 2px solid #31534a; outline-offset: 3px; }
        .portfolio-v4-effect-option > .portfolio-v4-effect-applied { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 0.25rem; font-size: 0.75rem; font-weight: 650; }
        .portfolio-v4-games-button { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.75rem; padding: 0.5rem 0.85rem; border: 1px solid rgba(29, 51, 47, 0.25); border-radius: 8px; background: rgba(255, 255, 255, 0.8); color: #1d332f; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; pointer-events: auto; }
        .portfolio-v4-games-button:hover { background: #fff; }
        .portfolio-v4-games-button:focus-visible { outline: 2px solid #1d332f; outline-offset: 3px; }
        .portfolio-v4-game-options { display: grid; gap: 0.5rem; padding: 1rem; }
        .portfolio-v4-game-option { display: flex; align-items: center; gap: 0.75rem; width: 100%; min-height: 3.75rem; padding: 0.75rem; border: 1px solid rgba(30, 27, 32, 0.2); border-radius: 8px; background: rgba(255, 255, 255, 0.65); color: inherit; font: inherit; text-align: left; cursor: pointer; }
        .portfolio-v4-game-option:hover { background: #fff; }
        .portfolio-v4-game-option:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        .portfolio-v4-game-option > svg { flex-shrink: 0; }
        .portfolio-v4-game-option > span { display: grid; gap: 0.2rem; flex: 1; min-width: 0; }
        .portfolio-v4-game-option strong { font-size: 0.9rem; }
        .portfolio-v4-game-option small { font-size: 0.75rem; }
        [data-slot="dialog-content"].portfolio-v4-game-dialog { width: min(92vw, 72rem); max-width: min(92vw, 72rem); max-height: 90dvh; grid-template-rows: auto minmax(0, 1fr); gap: 0; overflow: hidden; border-radius: 8px; padding: 0; background: #e9f0eb; color: #1d332f; }
        [data-slot="dialog-content"].portfolio-v4-game-dialog.is-picker { width: min(92vw, 28rem); }
        .portfolio-v4-game-dialog-header { display: flex; align-items: center; gap: 0.5rem; min-height: 3rem; padding: 0.5rem 3rem 0.5rem 1rem; border-bottom: 1px solid rgba(29, 51, 47, 0.15); }
        .portfolio-v4-game-dialog-title { margin: 0; }
        .portfolio-v4-game-back { display: grid; place-items: center; width: 2rem; height: 2rem; flex-shrink: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; cursor: pointer; }
        .portfolio-v4-game-back:hover { background: rgba(29, 51, 47, 0.08); }
        .portfolio-v4-game-back:focus-visible { outline: 2px solid currentColor; }
        .portfolio-v4-game-scroll { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
        .portfolio-v4-game-loading { min-height: 20rem; display: grid; place-items: center; margin: 0; }

        .portfolio-v4 {
          position: relative;
          min-height: 100dvh;
          overflow: hidden;
          isolation: isolate;
          background: #f3efe8;
          color: #1e1b20;
        }

        .portfolio-v4-clock-position {
          display: grid;
          justify-items: end;
          gap: 0.75rem;
          position: absolute;
          z-index: 4;
          top: clamp(1rem, 2vw, 1.5rem);
          right: clamp(1rem, 2vw, 1.5rem);
          pointer-events: none;
        }

        .portfolio-v4-scroll {
          position: relative;
          z-index: 1;
          height: 100dvh;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
        }

        .portfolio-v4-stage {
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(1rem, 2vw, 1.5rem);
        }

        .portfolio-v4-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-rows: repeat(4, minmax(0, 1fr));
          gap: 1.15rem;
          width: min(1000px, calc(100vw - 3rem), calc(100dvh - 5rem));
          height: min(1000px, calc(100vw - 3rem), calc(100dvh - 5rem));
          min-height: 0;
          align-items: stretch;
          transform: translateY(-1.5rem);
        }

        .portfolio-v4-card {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 1rem 1rem 0.8rem;
          border-radius: 28px;
          border: 1px solid rgba(255, 255, 255, 0.72);
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(18px) saturate(1.2);
          overflow: hidden;
          cursor: pointer;
          box-shadow: 0 14px 34px rgba(45, 35, 42, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.72);
          transition: transform 260ms ease, box-shadow 260ms ease, border-color 260ms ease;
        }

        .portfolio-v4-card:focus-visible {
          outline: 3px solid rgba(35, 35, 38, 0.8);
          outline-offset: 3px;
        }

        .portfolio-v4-card.is-expanded {
          grid-column: 1 / -1;
          grid-row: 1 / -1;
          z-index: 10;
          border-color: rgba(255, 255, 255, 0.98);
          background-color: rgba(255, 255, 255, 0.82);
          backdrop-filter: blur(24px) saturate(1.25);
          box-shadow: 0 34px 80px rgba(45, 35, 42, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.92);
          cursor: zoom-out;
        }

        .portfolio-v4-card.is-expanded:has(.portfolio-v4-download) {
          cursor: default;
        }

        .portfolio-v4-expanded-content {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(15rem, 0.85fr);
          align-items: center;
          gap: clamp(1.5rem, 5vw, 5rem);
          width: min(100%, 58rem);
          margin: auto;
          padding: clamp(1rem, 4vw, 3rem) 0;
        }

        .portfolio-v4-expanded-content p,
        .portfolio-v4-expanded-content h3 {
          margin: 0;
        }

        .portfolio-v4-profile-header {
          position: relative;
          grid-column: 1 / -1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: clamp(9rem, 20dvh, 13rem);
          overflow: hidden;
          padding: clamp(1rem, 3vw, 2rem);
          border: 1px solid rgba(255, 255, 255, 0.78);
          border-radius: 1.25rem;
          background: linear-gradient(112deg, rgba(240, 208, 218, 0.68), rgba(255, 255, 255, 0.48) 52%, rgba(194, 226, 216, 0.58));
        }

        .portfolio-v4-profile-heading {
          position: relative;
          z-index: 1;
        }

        .portfolio-v4-profile-heading h3 {
          font-size: clamp(2rem, 4vw, 3.4rem);
          line-height: 0.95;
          font-weight: 900;
        }

        .portfolio-v4-profile-heading > p:last-child {
          margin-top: 0.45rem;
          font-size: 0.95rem;
        }

        .portfolio-v4-expanded-content:has(.portfolio-v4-profile-header) .portfolio-v4-expanded-description {
          font-size: clamp(1rem, 1.3vw, 1.25rem) !important;
        }

        .portfolio-v4-sample-label {
          margin-bottom: 0.8rem !important;
          font-size: 0.7rem !important;
          font-weight: 800 !important;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .portfolio-v4-expanded-description {
          max-width: 36rem !important;
          font-size: clamp(1.15rem, 2vw, 1.8rem) !important;
          line-height: 1.35 !important;
        }

        .portfolio-v4-expanded-items {
          display: grid;
          gap: 0.9rem;
        }

        .portfolio-v4-profile-image {
          position: relative;
          z-index: 1;
          display: block;
          flex: 0 0 auto;
          width: clamp(7rem, 12vw, 9rem);
          aspect-ratio: 4 / 5;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.76);
          border-radius: 1.25rem;
          box-shadow: 0 16px 36px rgba(45, 35, 42, 0.16);
          object-fit: cover;
        }

        .portfolio-v4-expanded-item {
          padding-top: 0.75rem;
          border-top: 1px solid rgba(30, 27, 32, 0.18);
        }

        .portfolio-v4-expanded-item h3 {
          margin-bottom: 0.25rem;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .portfolio-v4-expanded-item p {
          font-size: clamp(0.9rem, 1.1vw, 1rem);
          line-height: 1.4;
        }

        .portfolio-v4-download {
          display: inline-flex;
          align-items: center;
          min-height: 2.75rem;
          margin-top: 1.25rem;
          padding: 0.7rem 1rem;
          border: 1px solid rgba(30, 27, 32, 0.32);
          border-radius: 999px;
          color: inherit;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 180ms ease, color 180ms ease;
        }

        .portfolio-v4-download:hover,
        .portfolio-v4-download:focus-visible {
          background: #1e1b20;
          color: #fff;
        }

        .portfolio-v4-download:focus-visible {
          outline: 3px solid rgba(35, 35, 38, 0.5);
          outline-offset: 3px;
        }

        .portfolio-v4-card::before {
          content: "";
          position: absolute;
          inset: auto -12% -22% auto;
          width: 16rem;
          height: 16rem;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.14);
          filter: blur(26px);
          pointer-events: none;
        }

        @media (hover: hover) and (prefers-reduced-motion: no-preference) {
          .portfolio-v4-card:hover:not(.is-expanded) {
            z-index: 2;
            transform: translateY(-6px);
            border-color: rgba(255, 255, 255, 0.98);
            box-shadow: 0 24px 48px rgba(45, 35, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          .portfolio-v4-card.is-expanded {
            animation: portfolio-v4-expand 280ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
          }

          @keyframes portfolio-v4-expand {
            from {
              opacity: 0.85;
              transform: scale(0.96);
            }

            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        }

        .portfolio-v4-card-top,
        .portfolio-v4-card-number {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .portfolio-v4-card-top {
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(28, 28, 31, 0.8);
        }

        .portfolio-v4-card-number {
          justify-content: flex-start;
          margin-bottom: 0;
          font-size: clamp(1rem, min(1.6vw, 3dvh), 1.35rem);
          font-weight: 800;
          letter-spacing: -0.06em;
          color: rgba(28, 28, 31, 0.9);
        }

        .portfolio-v4-card-body {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: clamp(0.2rem, 0.65dvh, 0.45rem);
          margin-top: auto;
          min-width: 0;
        }

        .portfolio-v4-card h2 {
          max-width: 100%;
          margin: 0;
          line-height: 0.9;
          letter-spacing: -0.09em;
          font-weight: 950;
          color: #17171a;
          overflow-wrap: anywhere;
        }

        .portfolio-v4-card p {
          max-width: 100%;
          margin: 0;
          line-height: 1.25;
          font-size: clamp(0.9rem, min(1.05vw, 2.2dvh), 1.05rem);
          color: rgba(28, 28, 31, 0.82);
          font-weight: 500;
        }

        .large-title {
          font-size: clamp(2.25rem, min(5.5vw, 7.5dvh), 6rem);
        }

        .intro-title {
          font-size: clamp(2rem, min(4vw, 5dvh), 4rem);
        }

        .medium-title {
          font-size: clamp(2rem, min(3.6vw, 5.5dvh), 3.6rem);
        }

        .small-title {
          font-size: clamp(1.25rem, min(2.4vw, 3dvh), 2.2rem);
        }

        .card-large-left {
          grid-column: 1 / span 2;
          grid-row: 1 / span 2;
        }

        .card-medium-top {
          grid-column: 3 / span 2;
          grid-row: 1;
        }

        .card-medium-middle {
          grid-column: 3 / span 2;
          grid-row: 2;
        }

        .card-bottom-left {
          grid-column: 1 / span 2;
          grid-row: 3;
        }

        .card-large-right {
          grid-column: 3 / span 2;
          grid-row: 3 / span 2;
        }

        .card-small-bottom-left {
          grid-column: 1;
          grid-row: 4;
        }

        .card-small-bottom-middle {
          grid-column: 2;
          grid-row: 4;
        }

        @media (min-width: 901px) {
          .card-small-bottom-middle p {
            font-size: clamp(0.72rem, min(1vw, 1.8dvh), 0.9rem);
            line-height: 1.1;
          }
        }

        .tone-peach {
          background: linear-gradient(135deg, rgba(240, 208, 218, 0.54), rgba(255, 255, 255, 0.24));
        }

        .tone-mint {
          background: linear-gradient(135deg, rgba(194, 226, 216, 0.54), rgba(255, 255, 255, 0.24));
        }

        .tone-mist {
          background: linear-gradient(135deg, rgba(203, 223, 230, 0.54), rgba(255, 255, 255, 0.22));
        }

        .tone-lilac {
          background: linear-gradient(135deg, rgba(225, 219, 235, 0.54), rgba(255, 255, 255, 0.24));
        }

        .tone-lavender {
          background: linear-gradient(135deg, rgba(224, 218, 236, 0.54), rgba(255, 255, 255, 0.24));
        }

        .tone-blush {
          background: linear-gradient(135deg, rgba(241, 226, 215, 0.54), rgba(255, 255, 255, 0.24));
        }

        @media (min-width: 901px) and (max-height: 680px) {
          .portfolio-v4-card {
            padding: 0.55rem;
          }

          .medium-title {
            font-size: 1.65rem;
          }

          .portfolio-v4-card-number {
            font-size: 0.9rem;
          }

          .portfolio-v4-card p {
            font-size: 0.72rem;
            line-height: 1.1;
          }

          .card-small-bottom-middle p {
            font-size: 0.68rem;
            line-height: 1.05;
          }
        }

        @media (max-width: 900px) {
          .portfolio-v4-stage { padding-top: 12.5rem; }
          .portfolio-v4-grid {
            grid-template-columns: 1fr;
            grid-template-rows: none;
            width: 100%;
            height: auto;
            min-height: 0;
            transform: none;
          }

          .portfolio-v4-card.is-expanded {
            position: fixed;
            inset: 1rem;
            z-index: 60;
            grid-column: auto;
            grid-row: auto;
            overflow-y: auto;
          }

          .portfolio-v4-expanded-content {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            margin: 0;
            padding: 1.5rem 0;
          }

          .portfolio-v4-profile-image {
            width: min(11rem, 56vw);
          }

          .portfolio-v4-profile-header {
            min-height: 10rem;
          }

          .card-large-left,
          .card-medium-top,
          .card-medium-middle,
          .card-bottom-left,
          .card-large-right,
          .card-small-bottom-left,
          .card-small-bottom-middle {
            grid-column: auto;
            grid-row: auto;
            min-height: 16rem;
          }
        }
      `}</style>
    </main>
  );
}
