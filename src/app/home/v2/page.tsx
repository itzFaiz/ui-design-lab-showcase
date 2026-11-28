import { ArrowUpRight, Play } from "lucide-react";

import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const queue = [
  { label: "Reply to Mara re: contract", time: "9m", done: false },
  { label: "Sketch onboarding v3", time: "40m", done: false },
  { label: "Ship the Tuesday digest", time: "done", done: true },
];

export default function HomeV2() {
  const group = getPageGroup("home");

  return (
    <div className="relative flex-1 overflow-hidden bg-[#0a0e17] text-slate-100">
      {/* aurora glow field */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-[8%] size-[30rem] rounded-full bg-emerald-400/25 blur-[110px] mix-blend-screen" />
        <div className="absolute top-10 right-[5%] size-[26rem] rounded-full bg-violet-500/25 blur-[110px] mix-blend-screen" />
        <div className="absolute bottom-[-10rem] left-1/3 size-[24rem] rounded-full bg-teal-400/15 blur-[110px] mix-blend-screen" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-28 pb-40">
        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur">
          In private beta &mdash; 40 teams so far
        </span>

        <h1 className="mt-6 max-w-3xl text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl md:text-7xl">
          Work at the pace your brain actually keeps.
        </h1>

        <p className="mt-6 max-w-xl text-lg text-slate-400">
          Drift turns your task list into one quiet queue &mdash; no pings, no
          red dots, no 9am stand-up you didn&apos;t need.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-slate-900 transition-transform hover:-translate-y-0.5">
            Join the beta
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <button className="inline-flex items-center gap-3 rounded-full border border-white/15 py-2.5 pr-6 pl-2.5 text-sm text-slate-200 hover:border-white/30">
            <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
              <Play className="size-3.5 fill-current" />
            </span>
            Watch the 90-second tour
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          No credit card. Cancel in one click, not eight.
        </p>

        <div className="mt-24 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
            <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Today, in order
            </p>
            <ul className="mt-4 space-y-3">
              {queue.map((item) => (
                <li key={item.label} className="flex items-center gap-3 text-sm">
                  <span
                    className={`size-2.5 shrink-0 rounded-full ${
                      item.done ? "bg-emerald-400" : "border border-slate-500"
                    }`}
                  />
                  <span
                    className={
                      item.done
                        ? "flex-1 text-slate-500 line-through"
                        : "flex-1 text-slate-200"
                    }
                  >
                    {item.label}
                  </span>
                  <span className="text-xs text-slate-500">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:mt-8">
            <p className="text-sm leading-relaxed text-slate-200">
              &ldquo;I stopped opening Slack before coffee. That&apos;s the
              whole review.&rdquo;
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Priya N. &mdash; Ops lead, Fernwood
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:-mt-4">
            <p className="text-4xl font-semibold tracking-tight text-white">
              2.4 hrs
            </p>
            <p className="mt-1 text-sm text-slate-400">
              saved per person, per week
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Measured across the beta cohort, not a projection.
            </p>
          </div>
        </div>
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v2" />
      ) : null}
    </div>
  );
}
