"use client";

import { useEffect, useId, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Atom,
  Box,
  Component,
  DollarSign,
  FileCode,
  Home,
  Info,
  Mail,
  Moon,
  Sparkles,
  Sun,
  Triangle,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { useTheme } from "@/components/theme/theme-provider";
import type { PageGroup } from "@/lib/pages-registry";

const GITHUB_URL = "https://github.com/itzFaiz/ui-design-lab-showcase";
const LIME = "#c8f26b";

const STACK: { name: string; icon: LucideIcon }[] = [
  { name: "Next.js", icon: Triangle },
  { name: "React", icon: Atom },
  { name: "Tailwind CSS", icon: Wind },
  { name: "shadcn/ui", icon: Component },
  { name: "Radix UI", icon: Box },
  { name: "Motion", icon: Zap },
  { name: "TypeScript", icon: FileCode },
];

const NODE_ICONS: Record<string, LucideIcon> = {
  home: Home,
  about: Info,
  contact: Mail,
  pricing: DollarSign,
};

const NOISE_BG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// The line enters flat from the outer side (away from the hero's center),
// pierces straight through the icon's own center point, exits flat on the
// inner side, then bends into one long, continuously-steepening curve —
// gentle at first, ending nearly vertical — rising for the top row and
// dropping for the bottom row. Mirrored via scale transforms (pivoting on
// that same point) to cover the other three corners without four bespoke
// paths.
// Exact geometry of the visible ConnectorArc path below — signals reuse
// this definition so dots stay attached to the line (never approximated).
const ARC_PATH = "M0,60 L130,60 C200,60 225,20 300,-30";

// One circulating signal: a bright core + halo + two lagging trailer dots,
// all driven by SMIL animateMotion on the EXACT arc path (transform-only,
// no JS, no layout cost). from/to are path fractions ("1;0" travels
// end-to-start). t0/t1 are fractions of a shared 8s timeline so the four
// corners fire in sequence with pauses between them. Disabled entirely
// under prefers-reduced-motion via motion-reduce:hidden.
function SignalDots({
  from,
  to,
  t0,
  t1,
}: {
  from: string;
  to: string;
  t0: number;
  t1: number;
}) {
  const fmt = (n: number) => String(Math.round(n * 10000) / 10000);
  // SMIL keyTimes must start at 0 and end at 1, so each dot holds
  // invisibly outside its active window [t0, t1] within the shared 8s loop.
  const dot = (
    r: number,
    fill: string,
    peak: string,
    lag: number,
  ) => {
    const a = t0 + lag;
    const b = t1 + lag;
    return (
      <circle r={r} fill={fill} opacity="0">
        <animate
          attributeName="opacity"
          values={`0;0;${peak};${peak};0;0`}
          keyTimes={`0;${fmt(a)};${fmt(a + 0.025)};${fmt(b - 0.025)};${fmt(b)};1`}
          dur="8s"
          repeatCount="indefinite"
        />
        <animateMotion
          dur="8s"
          repeatCount="indefinite"
          calcMode="linear"
          keyPoints={`${from};${from};${to};${to}`}
          keyTimes={`0;${fmt(a)};${fmt(b)};1`}
          path={ARC_PATH}
        />
      </circle>
    );
  };
  return (
    <g className="motion-reduce:hidden" aria-hidden="true">
      {dot(6, "#d3f0ae", "0.16", 0)}
      {dot(2.2, "#ffffff", "0.95", 0)}
      {dot(1.5, "#ffffff", "0.4", 0.02)}
      {dot(1.1, "#ffffff", "0.2", 0.04)}
    </g>
  );
}

function ConnectorArc({
  flipX,
  flipY,
  signal,
}: {
  flipX: boolean;
  flipY: boolean;
  signal: { from: string; to: string; t0: number; t1: number };
}) {
  const gradientId = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 120"
      width={300}
      height={120}
      className="absolute top-1/2 left-1/2 -mt-[60px] -ml-[100px]"
      style={{
        transformOrigin: "100px 60px",
        transform: `scaleX(${flipX ? -1 : 1}) scaleY(${flipY ? -1 : 1})`,
      }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.28)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <path
        d={ARC_PATH}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1"
      />
      <SignalDots from={signal.from} to={signal.to} t0={signal.t0} t1={signal.t1} />
    </svg>
  );
}

// Signal schedule on a shared 8s loop, clockwise around the hero:
// About TL runs LEFT→CURVE→UP, Contact TR runs TOP→CURVE→RIGHT,
// Pricing BR runs RIGHT→CURVE→DOWN, Home BL runs BOTTOM→CURVE→LEFT.
// Pauses between paths + a longer rest before the loop repeats, so it
// reads as ONE signal circulating.
const CORNERS = [
  { pos: "top-28 left-8 md:left-16", flipX: false, flipY: false, signal: { from: "0", to: "1", t0: 0, t1: 0.175 } },
  { pos: "top-28 right-8 md:right-16", flipX: true, flipY: false, signal: { from: "1", to: "0", t0: 0.2125, t1: 0.3875 } },
  { pos: "top-96 left-8 md:left-16", flipX: false, flipY: true, signal: { from: "1", to: "0", t0: 0.65, t1: 0.825 } },
  { pos: "top-96 right-8 md:right-16", flipX: true, flipY: true, signal: { from: "0", to: "1", t0: 0.4375, t1: 0.6125 } },
] as const;

function HeroThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration-mismatch guard
    setMounted(true);
  }, []);

  return (
    <button
      type="button"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
    >
      {mounted && resolvedTheme === "dark" ? (
        <Sun className="size-4" />
      ) : (
        <Moon className="size-4" />
      )}
    </button>
  );
}

function CornerNode({
  group,
  className,
  flipX,
  flipY,
  signal,
}: {
  group: PageGroup;
  className: string;
  flipX: boolean;
  flipY: boolean;
  signal: { from: string; to: string; t0: number; t1: number };
}) {
  const Icon = NODE_ICONS[group.slug] ?? Sparkles;
  const [hovered, setHovered] = useState(false);
  const description = `${group.variants.length} design ${
    group.variants.length === 1 ? "variant" : "variants"
  } — click to jump to this section.`;

  return (
    <a
      href={`#${group.slug}`}
      onClick={(e) => {
        e.preventDefault();
        document
          .querySelector(`#${group.slug}`)
          ?.scrollIntoView({ behavior: "smooth" });
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`absolute z-10 hidden w-max flex-col gap-2 md:flex ${className}`}
    >
      <div className="relative size-9">
        <ConnectorArc flipX={flipX} flipY={flipY} signal={signal} />
        <span
          className="relative z-10 flex size-9 items-center justify-center rounded-full border text-white transition-colors"
          style={{ borderColor: hovered ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.15)", backgroundColor: "#0a0a0a" }}
        >
          <Icon className="size-4" />
        </span>

        <div
          className={`pointer-events-none absolute top-1/2 z-20 w-52 -translate-y-1/2 rounded-lg border border-white/15 bg-[#0a0a0a] p-3 text-left shadow-xl transition-opacity duration-150 ${
            flipX ? "right-full mr-3" : "left-full ml-3"
          }`}
          style={{ opacity: hovered ? 1 : 0 }}
        >
          <p className="text-xs font-semibold text-white">{group.title}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-white/60">
            {description}
          </p>
        </div>
      </div>
      <div>
        <p className="text-xs font-medium text-white">• {group.title}</p>
        <p className="text-[11px] text-white/40">
          {group.variants.length} variant{group.variants.length === 1 ? "" : "s"}
        </p>
      </div>
    </a>
  );
}

export function GalleryHero({
  groups,
  totalVariants,
}: {
  groups: PageGroup[];
  totalVariants: number;
}) {
  const firstHref = groups[0] ? `#${groups[0].slug}` : "#";

  return (
    <div className="relative overflow-hidden bg-black">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{ backgroundImage: NOISE_BG }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 90% at 74% 0%, rgba(255,255,255,0.75), rgba(210,255,225,0.55) 28%, rgba(120,220,170,0.3) 48%, rgba(20,45,32,0.12) 68%, transparent 85%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 30% 40% at 28% 8%, rgba(255,255,255,0.2), transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl">
        {groups.slice(0, 4).map((group, i) => (
          <CornerNode
            key={group.slug}
            group={group}
            className={CORNERS[i].pos}
            flipX={CORNERS[i].flipX}
            flipY={CORNERS[i].flipY}
            signal={CORNERS[i].signal}
          />
        ))}

        <nav className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
              <circle cx="12" cy="12" r="10" fill="white" />
              <circle cx="16" cy="8" r="8" fill="black" />
            </svg>

            <div className="hidden items-center gap-6 rounded-full border border-white/10 bg-white/5 py-1.5 pr-1.5 pl-5 text-sm text-white/70 backdrop-blur md:flex">
              {groups.map((group) => (
                <a
                  key={group.slug}
                  href={`#${group.slug}`}
                  className="transition-colors hover:text-white"
                >
                  {group.title}
                </a>
              ))}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white"
              >
                Source
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>

            <div className="flex items-center gap-3">
              <HeroThemeToggle />
            </div>
          </nav>

          <div className="pointer-events-none relative z-10 flex flex-col items-center px-6 pt-4 pb-24 text-center sm:pb-32">
            <a
              href={firstHref}
              className="pointer-events-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-white/80 backdrop-blur"
            >
              <Sparkles className="size-3.5 text-[#34e5a6]" />
              Explore every variant
              <ArrowRight className="size-3.5" />
            </a>

            <h1
              className="max-w-full font-bold whitespace-normal text-white md:whitespace-nowrap"
              style={{ fontSize: "clamp(1.75rem, 5vw, 4.25rem)", lineHeight: 1.05, letterSpacing: "-0.02em" }}
            >
              One-click for endless inspiration
            </h1>

            <div className="relative">
              <p
                className="mt-5 max-w-full text-white/50 whitespace-normal md:whitespace-nowrap"
                style={{ fontSize: "clamp(0.85rem, 1.4vw, 1.05rem)" }}
              >
                Dive into every layout, where thoughtful design meets rapid iteration.
              </p>

              {/* 5 faded guide lines starting right below the subtext and
                  stretching down past the CTA row; the 1st/3rd/5th are
                  brighter and thicker */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-full z-0 hidden items-start justify-center gap-8 overflow-hidden sm:flex"
                style={{ height: "22rem" }}
              >
                <div className="relative w-0.5 self-stretch">
                  <span className="absolute inset-0 bg-gradient-to-b from-white/15 to-transparent" />
                  {/* rain-drop accent, starting just below the Explore Gallery button */}
                  <span className="absolute inset-x-0 top-24 h-20 animate-rain-fall bg-gradient-to-b from-white/[0.8] to-transparent" />
                </div>
                <span className="w-px self-stretch bg-gradient-to-b from-white/15 to-transparent" />

                <div className="relative w-0.5 self-stretch">
                  <span className="absolute inset-0 bg-gradient-to-b from-white/15 to-transparent" />
                  {/* rain-drop accent, starting where the 1st one ends */}
                  <span className="absolute inset-x-0 top-44 h-20 animate-rain-fall bg-gradient-to-b from-white/[0.8] to-transparent" style={{ animationDelay: "-1.2s" }} />
                </div>

                <span className="w-px self-stretch bg-gradient-to-b from-white/15 to-transparent" />

                <div className="relative w-0.5 self-stretch">
                  <span className="absolute inset-0 bg-gradient-to-b from-white/15 to-transparent" />
                  {/* rain-drop accent, starting where the 2nd one ends */}
                  <span className="absolute inset-x-0 top-64 h-20 animate-rain-fall bg-gradient-to-b from-white/[0.8] to-transparent" style={{ animationDelay: "-2.4s" }} />
                </div>
              </div>
            </div>

            <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href={firstHref}
                className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5"
              >
                Explore Gallery
                <ArrowUpRight className="ml-1.5 inline size-4" />
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-white/90"
              >
                View on GitHub
              </a>
            </div>

            {/* normal-flow row (not absolutely positioned) so margin-top
                actually pushes it, and everything below it, down as a block */}
            <div className="pointer-events-auto mt-40 flex w-full items-center justify-between">
              <div className="hidden items-center gap-3 sm:flex">
                <button
                  type="button"
                  aria-label="Scroll down"
                  onClick={() =>
                    document
                      .querySelector(firstHref)
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="flex size-9 items-center justify-center rounded-full bg-white text-black"
                >
                  <ArrowDown className="size-4" />
                </button>
                <span className="text-xs text-white/50">02/03 . Scroll to explore</span>
              </div>

              <div className="hidden flex-col items-end gap-1.5 sm:flex">
                <span className="text-xs font-medium" style={{ color: LIME }}>
                  {groups.length} pages · {totalVariants} variants
                </span>
                <div className="relative h-1 w-28 overflow-hidden rounded-full bg-white/15">
                  <div className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-6 py-10 sm:px-10">
        {STACK.map(({ name, icon: Icon }) => (
          <span
            key={name}
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white/40"
          >
            <Icon className="size-4" />
            {name}
          </span>
        ))}
        <span className="text-xs text-white/40">Designed and developed by Faizan Pathan</span>
      </div>
    </div>
  );
}
