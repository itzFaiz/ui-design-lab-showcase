import { Copy } from "lucide-react";

import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const integrations = ["Postgres", "Kafka", "Stripe", "Segment", "S3", "gRPC"];

export default function HomeV3() {
  const group = getPageGroup("home");

  return (
    <div className="flex-1 bg-[#0a0a0a] text-neutral-200">
      <div className="mx-auto max-w-5xl px-6 pt-10 pb-28">
        <nav className="flex items-center justify-between border-b border-white/10 pb-6 text-sm">
          <span className="font-mono text-[13px] tracking-tight text-white">
            &#9650; volt
          </span>
          <div className="hidden items-center gap-6 text-neutral-400 sm:flex">
            <span>Docs</span>
            <span>Changelog</span>
            <span>Pricing</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#cbff3f]/60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[#cbff3f]" />
            </span>
            all systems normal
          </span>
        </nav>

        <div className="mt-16 max-w-2xl">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-white sm:text-5xl">
            The event pipeline that doesn&apos;t page you at 3&nbsp;a.m.
          </h1>
          <p className="mt-5 text-base text-neutral-400">
            Volt replays, dedupes, and backfills before your on-call engineer
            even opens their laptop.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button className="rounded-md bg-[#cbff3f] px-4 py-2 text-sm font-medium text-black hover:bg-[#d9ff6b]">
              Read the docs
            </button>
            <div className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.03] py-2 pr-3 pl-4 font-mono text-sm text-neutral-300">
              npm create volt@latest
              <Copy className="size-3.5 text-neutral-500" />
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:col-span-2 sm:row-span-2">
            <p className="text-xs tracking-wide text-neutral-500 uppercase">
              Uptime, last 90 days
            </p>
            <p className="mt-3 text-5xl font-semibold tracking-tight text-white">
              99.995%
            </p>
            <svg viewBox="0 0 200 48" className="mt-6 h-12 w-full" fill="none">
              <polyline
                points="0,30 20,32 40,20 60,26 80,14 100,18 120,10 140,16 160,6 180,12 200,4"
                stroke="#cbff3f"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-4 text-xs text-neutral-500">
              12,004 auto-retries handled today &mdash; zero manual replays.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:col-span-2">
            <p className="text-xs tracking-wide text-neutral-500 uppercase">
              pipeline.ts
            </p>
            <pre className="mt-3 overflow-x-auto font-mono text-[13px] leading-relaxed">
              <code>
                <span className="text-neutral-500">1</span>{"  "}
                <span className="text-[#c586c0]">import</span>{" "}
                <span className="text-neutral-300">{"{ volt }"}</span>{" "}
                <span className="text-[#c586c0]">from</span>{" "}
                <span className="text-[#ce9178]">&quot;@volt/sdk&quot;</span>
                {"\n"}
                <span className="text-neutral-500">2</span>{"  "}
                {"\n"}
                <span className="text-neutral-500">3</span>{"  "}
                <span className="text-[#c586c0]">await</span>{" "}
                <span className="text-[#9cdcfe]">volt</span>
                <span className="text-neutral-300">.</span>
                <span className="text-[#dcdcaa]">on</span>
                <span className="text-neutral-300">(</span>
                <span className="text-[#ce9178]">&quot;order.paid&quot;</span>
                <span className="text-neutral-300">, handler)</span>
              </code>
            </pre>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs tracking-wide text-neutral-500 uppercase">
              Ships with
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {integrations.map((name) => (
                <span
                  key={name}
                  className="rounded border border-white/10 px-1.5 py-0.5 text-[11px] text-neutral-300"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs tracking-wide text-neutral-500 uppercase">
              p99 latency
            </p>
            <p className="mt-3 text-2xl font-semibold text-white">41ms</p>
            <p className="mt-1 text-xs text-neutral-500">
              across 6 regions, this week
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:col-span-2">
            <p className="text-sm text-neutral-300">
              &ldquo;We ripped out four cron jobs and a Slack bot whose only
              job was retrying webhooks by hand.&rdquo;
            </p>
            <p className="mt-3 text-xs text-neutral-500">
              Dee K. &mdash; Staff engineer, payments infra
            </p>
          </div>
        </div>
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v3" />
      ) : null}
    </div>
  );
}
