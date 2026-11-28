# UI Design Lab

A Next.js playground for designing and comparing several UI variations of the same page side by side: landing pages, category grids, product cards, storefront flows, portfolio concepts, small games and 3D scenes.

**Live demo: [ui-design-lab-showcase.vercel.app](https://ui-design-lab-showcase.vercel.app)**

Designed and developed by [Faizan Pathan](https://faizan-pathan.vercel.app), Senior Frontend & Mobile Developer.

## What it demonstrates

- **Convention-based routing.** Drop a folder into `src/app/<page>/<variant>/` and it appears in the gallery automatically. No registration step (see `src/lib/pages-registry.ts`).
- **Many distinct visual directions, one codebase.** Home heroes, category explorers, product cards with cart and checkout flows, a command palette, pricing and contact layouts.
- **Interaction and motion.** Motion-based animation, canvas effects (elastic dots, honeycomb ripples, fluid simulation), a jigsaw puzzle and a sudoku game.
- **3D on the web.** React Three Fiber scenes, including an animated robot and a scroll-driven developer workstation sequence.
- **A consistent component system.** shadcn/ui components on Radix primitives, Tailwind CSS v4, light and dark themes via next-themes.
- **Type-safe build.** TypeScript throughout; the production build type-checks and lints cleanly.

## How it works

Pages live under `src/app/<page>/<variant>/`:

```text
src/app/
  home/
    v1/page.tsx
    v2/page.tsx
  categories/
    v1/page.tsx
  product-card/
    v1/page.tsx
```

`src/lib/pages-registry.ts` scans `src/app` at request time, treats every non-reserved top-level folder as a **page** and every sub-folder containing a `page.tsx` as a **variant**. The gallery on `/` renders a card for each page with links to its variants.

A variant can add a `meta.json` next to its `page.tsx` to control its gallery label:

```json
{
  "title": "Minimal Hero",
  "description": "Centered hero with a simple feature row",
  "tags": ["hero", "minimal"]
}
```

Without it, the title is derived from the folder name.

### Adding a design

1. Create `src/app/<page>/<variant>/page.tsx`, for example `src/app/home/v20/page.tsx`.
2. Optionally add a `meta.json` beside it.
3. Run the dev server: the variant appears in the gallery at `/<page>/<variant>`.

## Tech stack

- [Next.js](https://nextjs.org) (App Router), React 19, TypeScript
- [Tailwind CSS v4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on Radix primitives
- [next-themes](https://github.com/pacocoursey/next-themes) for light and dark mode
- [Motion](https://motion.dev) for animation, [Recharts](https://recharts.org) for charts
- [React Three Fiber](https://r3f.docs.pmnd.rs) and [three.js](https://threejs.org) for 3D

## Getting started

Requires Node.js 22+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to browse the gallery.

```bash
pnpm build   # production build (type-checks)
pnpm start   # serve the production build
pnpm lint    # ESLint
```

## Project structure

```text
src/
  app/                  # pages + variants (auto-discovered), root layout and gallery
  components/
    lab/                # gallery UI: page cards, live preview, toolbar
    categories/         # category explorers
    product-card/       # product cards and storefront flows
    portfolio/          # portfolio concepts, 3D scenes, games, effects
    theme/              # theme provider and toggle
    ui/                 # shadcn/ui component library
  hooks/
  lib/
    pages-registry.ts   # scans src/app and builds the gallery data
```

## Notes

- Shopping carts, bids and checkouts are **front-end demos** with local state only. There are no payments or real orders.
- Brand names, products, people and contact details in the demos are fictional.

## Credits

- The 3D robot model (`public/portfolio-v7-meshy-robot.glb`) was generated with [Meshy](https://www.meshy.ai) and is used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- UI components are based on [shadcn/ui](https://ui.shadcn.com) (MIT).

## License

© Faizan Pathan. All rights reserved. This repository is shared as a portfolio showcase; no license is granted to copy, redistribute or resell its code or assets.
