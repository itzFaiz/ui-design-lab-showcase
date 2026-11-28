import { Fredoka, Caveat } from "next/font/google";
import { PartyPopper, ListChecks, MapPin } from "lucide-react";

import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["600"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["600"] });

const stickers = [
  {
    icon: PartyPopper,
    color: "#ffd23f",
    rotate: "-rotate-6",
    title: "Auto-picks a date",
    body: "Polls everyone, closes the vote, done by Tuesday.",
  },
  {
    icon: ListChecks,
    color: "#5dc9f1",
    rotate: "rotate-3",
    title: "Assigns the annoying jobs",
    body: "Ice, playlist, and the one folding table, fairly.",
  },
  {
    icon: MapPin,
    color: "#ff6b4a",
    rotate: "-rotate-2",
    title: "One link, not five apps",
    body: "Address, time, and RSVPs live in the same place.",
  },
];

export default function HomeV6() {
  const group = getPageGroup("home");

  return (
    <div className="relative flex-1 overflow-hidden bg-[#fff8ec] text-[#1a1a1a]">
      <svg className="pointer-events-none absolute -top-10 -right-16 w-72 opacity-90" viewBox="0 0 130 130">
        <path
          d="M50,8 C75,2 118,15 122,48 C126,78 108,115 75,124 C45,132 8,112 4,78 C0,45 24,15 50,8 Z"
          fill="#ffd23f"
          stroke="#000"
          strokeWidth="2.5"
        />
      </svg>
      <svg className="pointer-events-none absolute bottom-[-4rem] left-[-3rem] w-64 opacity-90" viewBox="0 0 130 130">
        <path
          d="M52,6 C82,0 124,22 120,55 C117,86 92,120 58,122 C28,124 4,98 6,66 C8,34 24,12 52,6 Z"
          fill="#5dc9f1"
          stroke="#000"
          strokeWidth="2.5"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-3xl px-6 pt-20 pb-32 text-center">
        <div className="mb-6 flex items-center justify-between text-left">
          <span className={`${fredoka.className} text-xl`}>confetti.</span>
          <div className="flex gap-5 text-sm font-medium text-[#1a1a1a]/60">
            <span>How it works</span>
            <span>Pricing</span>
          </div>
        </div>

        <span className="mb-6 inline-block -rotate-2 rounded-full border-2 border-black bg-white px-3 py-1 text-xs font-bold">
          for groups of humans, not conferences
        </span>

        <h1
          className={`${fredoka.className} text-4xl leading-tight sm:text-5xl md:text-6xl`}
        >
          Throw a party without a{" "}
          <span className="relative inline-block">
            group-chat meltdown
            <svg
              className="absolute -bottom-2 left-0 h-2.5 w-full"
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
            >
              <path
                d="M0,5 Q10,0 20,5 T40,5 T60,5 T80,5 T100,5"
                fill="none"
                stroke="#ff6b4a"
                strokeWidth="3"
              />
            </svg>
          </span>
          .
        </h1>

        <p className="mx-auto mt-7 max-w-xl text-lg text-[#1a1a1a]/70">
          Confetti picks the date most people can actually make, sends the
          reminders, and nags exactly one person about the ice.
        </p>

        <div className="relative mt-10 inline-block">
          <button className="rounded-full border-[3px] border-black bg-[#ff6b4a] px-7 py-3.5 font-bold shadow-[4px_4px_0_#000] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]">
            Plan your first hangout
          </button>
          <span
            className={`${caveat.className} absolute top-1/2 left-full ml-3 hidden -translate-y-1/2 -rotate-6 text-lg whitespace-nowrap text-[#1a1a1a]/70 sm:block`}
          >
            &larr; seriously, 90 seconds
          </span>
        </div>

        <p className="mt-6 text-sm text-[#1a1a1a]/50">
          Free for groups under 12. No app to download.
        </p>

        <div className="mt-24 flex flex-wrap justify-center gap-6">
          {stickers.map((s) => (
            <div
              key={s.title}
              className={`${s.rotate} flex w-56 flex-col items-start gap-2 rounded-3xl border-[3px] border-black bg-white px-5 py-5 text-left shadow-[6px_6px_0_#000]`}
            >
              <span
                className="flex size-9 items-center justify-center rounded-full border-2 border-black"
                style={{ backgroundColor: s.color }}
              >
                <s.icon className="size-4.5" />
              </span>
              <p className="font-bold">{s.title}</p>
              <p className="text-sm text-[#1a1a1a]/60">{s.body}</p>
            </div>
          ))}
        </div>
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v6" />
      ) : null}
    </div>
  );
}
