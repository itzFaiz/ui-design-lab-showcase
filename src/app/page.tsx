import { GalleryHero } from "@/components/lab/hero";
import { PageGroupCard } from "@/components/lab/page-card";
import { getPageGroups } from "@/lib/pages-registry";

export default function GalleryPage() {
  const groups = getPageGroups();
  const totalVariants = groups.reduce((sum, g) => sum + g.variants.length, 0);

  return (
    <div className="flex flex-1 flex-col">
      <GalleryHero groups={groups} totalVariants={totalVariants} />

      <main className="flex-1">
        {groups.length === 0 ? (
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-24 text-center text-muted-foreground sm:px-10">
            <p className="font-medium text-foreground">No pages yet</p>
            <p className="max-w-sm text-sm">
              Add a route like{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                src/app/home/v1/page.tsx
              </code>{" "}
              and it will show up here automatically.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <PageGroupCard key={group.slug} group={group} />
          ))
        )}
      </main>
    </div>
  );
}
