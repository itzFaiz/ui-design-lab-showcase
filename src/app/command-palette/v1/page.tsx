import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const models = [
  {
    name: "Gemma 4 26B A4B IT",
    badge: "text-zinc-500",
    active: false,
  },
  {
    name: "Gemma 4 31B IT",
    badge: "text-zinc-400",
    active: true,
  },
  {
    name: "Lyria 3 Clip Preview",
    badge: "text-zinc-500",
    active: false,
  },
];

export default function CommandPaletteV1() {
  const group = getPageGroup("command-palette");

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-950 px-6 py-24">
      <div className="w-full max-w-[540px] rounded-xl border border-zinc-800 bg-[#141414] p-5">
        {/* Top row */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white">Google</span>
          <kbd className="font-mono text-xs text-zinc-500">esc</kbd>
        </div>

        {/* Search bar */}
        <div className="mt-4 text-sm text-zinc-600">
          <span className="rounded bg-orange-500/40 px-0.5 text-orange-200">
            S
          </span>
          earch
        </div>

        {/* Section heading */}
        <p className="mb-1 mt-3 text-xs font-semibold uppercase tracking-wider text-indigo-400">
          Google
        </p>

        {/* List items */}
        <div>
          {models.map((model) => (
            <div
              key={model.name}
              className={
                model.active
                  ? "flex items-center justify-between rounded-md bg-orange-500/30 px-2 py-1.5 text-white"
                  : "flex items-center justify-between px-2 py-1.5 text-zinc-400"
              }
            >
              <span>{model.name}</span>
              <span className={`text-xs ${model.badge}`}>Free</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center gap-4 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            Connect an integration
            <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-zinc-400">
              ctrl+a
            </kbd>
          </span>
          <span className="flex items-center gap-1.5">
            Favorite
            <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-zinc-400">
              ctrl+f
            </kbd>
          </span>
        </div>
      </div>

      {group ? (
        <PreviewToolbar
          pageTitle="Command Palette"
          siblings={group.variants}
          activeSlug="v1"
        />
      ) : null}
    </div>
  );
}
