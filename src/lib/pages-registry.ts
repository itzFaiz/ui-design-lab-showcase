import fs from "node:fs";
import path from "node:path";

export type VariantMeta = {
  title?: string;
  description?: string;
  tags?: string[];
};

export type Variant = VariantMeta & {
  slug: string;
  title: string;
  href: string;
};

export type PageGroup = {
  slug: string;
  title: string;
  variants: Variant[];
};

const APP_DIR = path.join(process.cwd(), "src", "app");

// Folders in src/app that are framework/routing plumbing, not a design page.
const RESERVED_SEGMENTS = new Set([
  "api",
  "favicon.ico",
  "globals.css",
  "layout.tsx",
  "page.tsx",
  "not-found.tsx",
  "error.tsx",
  "loading.tsx",
  "opengraph-image.tsx",
  "twitter-image.tsx",
  "icon.tsx",
  "apple-icon.tsx",
  "sitemap.ts",
  "robots.ts",
]);

function isRoutableFolder(name: string) {
  if (RESERVED_SEGMENTS.has(name)) return false;
  if (name.startsWith("_")) return false; // private folder
  if (name.startsWith(".")) return false;
  if (name.startsWith("(") || name.startsWith("@")) return false; // route group / parallel slot
  return true;
}

function humanize(slug: string) {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function readVariantMeta(pageSlug: string, variantSlug: string): VariantMeta {
  const metaPath = path.join(APP_DIR, pageSlug, variantSlug, "meta.json");
  if (!fs.existsSync(metaPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(metaPath, "utf-8")) as VariantMeta;
  } catch {
    return {};
  }
}

/**
 * Scans src/app for `<page>/<variant>/page.tsx` folders and turns them into
 * gallery entries. Adding a new page or variant on disk is all that's needed
 * for it to show up here — nothing to register by hand.
 */
export function getPageGroups(): PageGroup[] {
  if (!fs.existsSync(APP_DIR)) return [];

  const pageSlugs = fs
    .readdirSync(APP_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isRoutableFolder(entry.name))
    .map((entry) => entry.name)
    .sort();

  const groups: PageGroup[] = [];

  for (const pageSlug of pageSlugs) {
    const pageDir = path.join(APP_DIR, pageSlug);
    const variantSlugs = fs
      .readdirSync(pageDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && isRoutableFolder(entry.name))
      .filter((entry) =>
        fs.existsSync(path.join(pageDir, entry.name, "page.tsx"))
      )
      .map((entry) => entry.name)
      .sort();

    if (variantSlugs.length === 0) continue;

    const variants: Variant[] = variantSlugs.map((variantSlug) => {
      const meta = readVariantMeta(pageSlug, variantSlug);
      return {
        slug: variantSlug,
        title: meta.title ?? humanize(variantSlug),
        description: meta.description,
        tags: meta.tags,
        href: `/${pageSlug}/${variantSlug}`,
      };
    });

    groups.push({ slug: pageSlug, title: humanize(pageSlug), variants });
  }

  return groups;
}

export function getPageGroup(slug: string): PageGroup | undefined {
  return getPageGroups().find((group) => group.slug === slug);
}
