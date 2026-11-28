import { Instrument_Serif } from "next/font/google";

import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const serif = Instrument_Serif({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400"],
});

export default function HomeV5() {
  const group = getPageGroup("home");

  return (
    <div className="flex-1 bg-[#f6f2ea] text-[#241f1c]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8">
        <span className={`${serif.className} text-2xl italic`}>Kioku</span>
        <div className="flex gap-6 text-xs tracking-[0.15em] text-[#241f1c]/60 uppercase">
          <span>Shop</span>
          <span>Journal</span>
          <span>About</span>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 pt-14 text-center">
        <h1 className="text-4xl leading-tight font-light tracking-tight sm:text-5xl">
          Bound for the{" "}
          <span className={`${serif.className} italic`}>long</span> version
          of your ideas.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-[#241f1c]/60">
          A stitched notebook with paper heavy enough to hold a fountain pen.
          One size, one binding, refilled forever.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <a
            href="#"
            className="rounded-full border border-[#241f1c]/30 px-7 py-2.5 text-sm tracking-wide hover:bg-[#241f1c] hover:text-[#f6f2ea]"
          >
            Preorder &mdash; ships October
          </a>
          <span className="text-xs text-[#241f1c]/50">
            &yen;4,200 &middot; one size, one binding
          </span>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-md px-10 pb-4">
        <svg
          viewBox="0 0 400 260"
          className="w-full -rotate-2 text-[#241f1c]/80 drop-shadow-[0_18px_30px_rgba(36,31,28,0.12)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M40,42 190,27 190,222 40,236 Z" />
          <path d="M210,27 360,42 360,236 210,222 Z" />
          <path d="M200,22 Q194,130 200,238" strokeWidth="1.2" />
          {[70, 95, 120, 145, 170, 195].map((y, i) => (
            <line
              key={`l-${y}`}
              x1={54}
              y1={y - i}
              x2={176}
              y2={y - i * 2}
              opacity="0.35"
              strokeWidth="1"
            />
          ))}
          {[70, 95, 120, 145, 170, 195].map((y, i) => (
            <line
              key={`r-${y}`}
              x1={224}
              y1={y - i * 2}
              x2={346}
              y2={y - i}
              opacity="0.35"
              strokeWidth="1"
            />
          ))}
          <line x1="252" y1="205" x2="332" y2="158" strokeWidth="2" />
          <circle cx="332" cy="158" r="2.5" fill="currentColor" />
        </svg>
      </div>

      <p className="pt-4 pb-24 text-center text-xs tracking-[0.2em] text-[#241f1c]/45 uppercase">
        Made in one workshop. Sixty a week, by hand.
      </p>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v5" />
      ) : null}
    </div>
  );
}
