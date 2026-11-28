"use client";

import Link from "next/link";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { Variant } from "@/lib/pages-registry";

/**
 * Floating overlay shown on every design variant page. Kept fixed/small so it
 * never interferes with the actual design being reviewed underneath it.
 *
 * The variant list is the one part that grows unbounded as more variants get
 * added, so it's the only part that scrolls — the gallery link, page title,
 * and theme toggle stay fixed and always visible, and the whole bar is
 * capped to the viewport width instead of overflowing it.
 */
export function PreviewToolbar({
  pageTitle,
  siblings,
  activeSlug,
}: {
  pageTitle: string;
  siblings: Variant[];
  activeSlug: string;
}) {
  const activeRef = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  const active = siblings.find((variant) => variant.slug === activeSlug);

  useEffect(() => {
    if (open) activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [activeSlug, open]);

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex w-fit max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1 rounded-full border bg-background/90 p-1 shadow-lg backdrop-blur">
      <Link
        href="/"
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        aria-label="Back to gallery"
      >
        <LayoutGrid className="size-4" />
      </Link>
      <span className="hidden shrink-0 px-2 text-xs font-medium text-muted-foreground sm:block">
        {pageTitle}
      </span>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <span className="truncate">
          {active ? active.title : pageTitle}
        </span>
        <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold">
          {siblings.length}
        </span>
        <ChevronDown className={`size-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div className="no-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto">
          {siblings.map((variant) => (
            <Link
              key={variant.slug}
              ref={variant.slug === activeSlug ? activeRef : undefined}
              href={variant.href}
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                variant.slug === activeSlug
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {variant.title}
            </Link>
          ))}
        </div>
      ) : null}
      <ThemeToggle />
    </div>
  );
}
