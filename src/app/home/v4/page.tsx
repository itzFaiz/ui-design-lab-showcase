import { Fraunces } from "next/font/google";

import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["400"],
});

const tickerItems = [
  "The Long Game",
  "Kitchen Notes",
  "Cold Open",
  "Field Report",
  "Two Sundays",
  "Overheard",
];

const index = [
  {
    n: "01",
    title: "Draft in a page that looks like the finished email.",
    body: "No separate preview step, no surprise at send.",
  },
  {
    n: "02",
    title: "Send at the rate your list actually opens.",
    body: "Not a forced Tuesday, not a forced Thursday.",
  },
  {
    n: "03",
    title: "See who forwarded it, not just who opened it.",
    body: "Forwards are the metric that pays your rent.",
  },
];

export default function HomeV4() {
  const group = getPageGroup("home");

  return (
    <div className="flex-1 bg-white text-neutral-950">
      <div className="mx-auto max-w-5xl px-6 pt-8">
        <div className="flex items-baseline justify-between border-b border-neutral-950 pb-4">
          <span className="text-sm font-black tracking-[0.2em]">
            BROADSHEET
          </span>
          <div className="flex gap-6 text-xs font-medium tracking-wide text-neutral-500 uppercase">
            <span>Issues</span>
            <span>Write</span>
            <span>Log in</span>
          </div>
        </div>

        <div className="overflow-hidden border-b border-neutral-200 py-2.5 text-xs tracking-wide text-neutral-500 uppercase">
          <div className="animate-marquee flex w-max gap-8">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="flex items-center gap-8">
                {item}
                <span className="text-neutral-300">&bull;</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 pt-14 sm:grid-cols-12">
        <h1 className="text-[13vw] leading-[0.92] font-black tracking-tighter uppercase sm:col-span-8 sm:text-7xl md:text-8xl">
          Write the
          <br />
          <span className={`${fraunces.className} normal-case`}>issue</span>
          <br />
          they forward.
        </h1>

        <div className="flex flex-col justify-end gap-6 sm:col-span-4">
          <p className="text-neutral-600">
            Broadsheet is layout, delivery, and a paying-subscriber page for
            one writer with one deadline a week. No drag-and-drop grid to
            fight on a Tuesday night.
          </p>
          <div>
            <a
              href="#"
              className="inline-flex items-center gap-2 text-lg font-medium underline decoration-2 underline-offset-4"
            >
              Start issue No. 1 &rarr;
            </a>
            <p className="mt-2 text-xs text-neutral-500">
              Free through your first 100 subscribers.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl divide-y divide-neutral-200 px-6 pt-24">
        {index.map((item) => (
          <div
            key={item.n}
            className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
          >
            <span className="font-mono text-sm text-neutral-400 sm:col-span-1">
              {item.n}
            </span>
            <p className="text-xl font-medium tracking-tight sm:col-span-6">
              {item.title}
            </p>
            <p className="text-sm text-neutral-500 sm:col-span-5">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-5xl px-6 pt-16 pb-28 text-xs tracking-wide text-neutral-400 uppercase">
        Vol. 04, No. 112 &mdash; issued most Tuesdays
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v4" />
      ) : null}
    </div>
  );
}
