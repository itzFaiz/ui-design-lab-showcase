"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  DollarSign,
  Home,
  Info,
  LayoutGrid,
  Mail,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LivePreview } from "@/components/lab/live-preview";
import type { PageGroup, Variant } from "@/lib/pages-registry";

const PAGE_SIZE = 5;

const GROUP_ICONS: Record<string, LucideIcon> = {
  home: Home,
  about: Info,
  contact: Mail,
  pricing: DollarSign,
};

function VariantThumbnail({ variant }: { variant: Variant }) {
  return (
    <Link
      href={variant.href}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] w-full border-b">
        <LivePreview src={variant.href} />
        <span className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow-sm ring-1 ring-border transition-opacity group-hover:opacity-100">
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
      <div className="flex flex-col gap-1.5 p-3.5">
        <span className="text-sm font-medium">{variant.title}</span>
        {variant.description ? (
          <span className="text-muted-foreground line-clamp-2 text-xs">
            {variant.description}
          </span>
        ) : null}
        {variant.tags?.length ? (
          <div className="mt-1 flex flex-wrap gap-1">
            {variant.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="px-1.5 py-0 text-[10px] font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export function PageGroupCard({ group }: { group: PageGroup }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(group.variants.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visibleVariants = group.variants.slice(start, start + PAGE_SIZE);
  const Icon = GROUP_ICONS[group.slug] ?? LayoutGrid;

  return (
    <section id={group.slug} className="scroll-mt-6 border-b py-10 last:border-b-0 sm:py-12">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Icon className="size-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{group.title}</h2>
              <p className="text-muted-foreground text-sm">
                {group.variants.length} design{" "}
                {group.variants.length === 1 ? "variant" : "variants"}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            /{group.slug}
          </Badge>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleVariants.map((variant) => (
            <VariantThumbnail key={variant.slug} variant={variant} />
          ))}
        </div>

        {totalPages > 1 ? (
          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-muted-foreground text-xs">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
