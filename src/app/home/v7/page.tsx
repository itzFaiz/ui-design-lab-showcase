import { PreviewToolbar } from "@/components/lab/preview-toolbar";
import { getPageGroup } from "@/lib/pages-registry";

const stats = [
  ["Avg. page weight", "4.2kb"],
  ["Time to first byte", "40ms"],
  ["JavaScript shipped", "0kb"],
  ["Build step", "none"],
];

const source = `<!doctype html>
<html>
  <body>
    <h1>Ship a page that loads
    before you finish blinking.</h1>
    <p>No bundler. No hydration.
    Just the file you wrote.</p>
  </body>
</html>`;

export default function HomeV7() {
  const group = getPageGroup("home");

  return (
    <div className="flex-1 bg-white font-serif text-black">
      <nav className="border-b-2 border-black px-6 py-3 font-mono text-xs tracking-wide">
        <span className="text-[#0000ee] underline">HOME</span>
        {" · "}
        <span className="text-[#0000ee] underline">DOCS</span>
        {" · "}
        <span className="text-[#0000ee] underline">PRICING</span>
        {" · "}
        <span className="text-[#0000ee] underline">LOG IN</span>
      </nav>

      <div className="mx-auto max-w-3xl px-6 pt-16 pb-24">
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">
          Ship a page that loads before you finish blinking.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed">
          plain.host serves flat HTML over HTTP. No React hydration, no build
          queue, no five-second loading spinner in front of a bio page.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-5 font-sans">
          <button className="border-2 border-black px-5 py-2 text-sm font-medium hover:bg-black hover:text-white">
            install &rarr;
          </button>
          <a href="#" className="text-[#0000ee] underline">
            or read the one-page spec
          </a>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-0 border-2 border-black sm:grid-cols-2">
          <div className="border-b-2 border-black p-5 sm:border-r-2 sm:border-b-0">
            <p className="mb-3 font-mono text-xs tracking-wide text-black/50 uppercase">
              index.html
            </p>
            <pre className="overflow-x-auto font-mono text-[13px] leading-relaxed text-black/70">
              {source}
            </pre>
          </div>
          <div className="flex flex-col justify-center p-5">
            <p className="mb-3 font-mono text-xs tracking-wide text-black/50 uppercase">
              &rarr; renders as
            </p>
            <p className="text-2xl leading-snug font-bold">
              Ship a page that loads
              <br />
              before you finish blinking.
            </p>
            <p className="mt-2 text-sm text-black/70">
              No bundler. No hydration. Just the file you wrote.
            </p>
          </div>
        </div>

        <table className="mt-12 w-full border-collapse font-mono text-sm">
          <thead>
            <tr>
              <th className="border-2 border-black p-2 text-left">metric</th>
              <th className="border-2 border-black p-2 text-left">value</th>
            </tr>
          </thead>
          <tbody>
            {stats.map(([k, v]) => (
              <tr key={k}>
                <td className="border-2 border-black p-2">{k}</td>
                <td className="border-2 border-black p-2">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-12 font-sans text-sm text-black/50">
          No cookies. No analytics pixel. This sentence is the entire privacy
          policy.
        </p>
      </div>

      {group ? (
        <PreviewToolbar pageTitle="Home" siblings={group.variants} activeSlug="v7" />
      ) : null}
    </div>
  );
}
