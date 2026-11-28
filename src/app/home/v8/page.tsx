import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const boot = [
  ["ok", "scheduling engine", "4ms"],
  ["ok", "retry queue", "2ms"],
  ["ok", "dead man's switch", "1ms"],
  ["ok", "zero oauth required", "0ms"],
];

const jobs = [
  ["nightly-backup", "ok", "03:00:02"],
  ["invoice-retry", "ok", "01:15:44"],
  ["report-email", "failed→sms sent", "09:00:01"],
];

export default function HomeV8() {
  const group = getPageGroup("home");

  return (
    <div className="relative flex-1 overflow-hidden bg-[#050c07] font-mono text-[#39ff6a]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(0,0,0,0.6) 0px, rgba(0,0,0,0.6) 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />

      <div className="relative z-10 mx-auto max-w-2xl px-6 pt-16 pb-28 text-sm">
        <p className="text-[#1f8a3f]">nohup v2.3.1 booting&hellip;</p>
        <div className="mt-2 space-y-0.5 text-[#1f8a3f]">
          {boot.map(([status, label, time]) => (
            <p key={label}>
              [{status}] {label}
              <span className="inline-block w-2" />
              <span className="text-[#1f8a3f]/60">{time}</span>
            </p>
          ))}
        </div>

        <h1
          className="mt-10 text-2xl leading-snug font-bold sm:text-3xl"
          style={{ textShadow: "0 0 10px rgba(57,255,106,0.55)" }}
        >
          &gt; Cron jobs that outlive your laptop lid.
        </h1>
        <p className="mt-4 max-w-xl text-[#39ff6a]/80">
          Write a bash script. Point nohup at it. Close the laptop. It still
          runs at 3am, and it texts you if it doesn&apos;t.
        </p>

        <div className="mt-8 border border-[#1f8a3f]/50 bg-black/30 p-4">
          <p>
            $ curl -sL nohup.sh/install | sh
            <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-[#39ff6a] align-middle" />
          </p>
        </div>
        <p className="mt-3 text-xs text-[#1f8a3f]">
          No dashboard you have to open. Failures come to you.
        </p>

        <div className="mt-14">
          <p className="text-[#1f8a3f]">$ nohup ps --recent</p>
          <div className="mt-2 border border-[#1f8a3f]/40">
            <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 border-b border-[#1f8a3f]/40 px-3 py-2 text-xs text-[#1f8a3f]">
              <span>JOB</span>
              <span>STATUS</span>
              <span>LAST RUN</span>
            </div>
            {jobs.map(([job, status, time]) => (
              <div
                key={job}
                className="grid grid-cols-[1fr_auto_auto] gap-x-6 px-3 py-2 text-xs"
              >
                <span>{job}</span>
                <span>{status}</span>
                <span className="text-[#39ff6a]/70">{time}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-14 text-xs text-[#1f8a3f]">
          built by two people who got tired of paying for pagerduty on a
          $9/mo side project.
        </p>
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v8" />
      ) : null}
    </div>
  );
}
