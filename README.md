# WalkAbout — Explore India. Your Way.

WalkAbout is an India-first travel discovery experience. Its signature entry point is an interactive 3D Earth that lets visitors explore India's 28 states and 8 Union Territories before moving into destination discovery.

## Current implementation

The current repository is the **globe and discovery foundation**, not yet the complete travel marketplace.

- **3D satellite Earth:** day/night imagery, cloud layer, global relief, regional India detail, and atmospheric shading.
- **India exploration:** one-time orbital introduction, scroll-driven camera movement, and India-centered focus.
- **36 region layer:** GeoJSON-backed state and Union Territory fills, outlines, hover states, and selection.
- **Destination search:** region and destination search, category filtering, and Famous / Becoming Famous discovery filters.
- **Destination focus:** selecting a state from the globe opens its state guide; curated destinations can still be focused on the globe or opened as detail pages.
- **Compatibility mode:** a searchable state and destination experience remains available when 3D WebGL cannot be used or is interrupted, and state/destination selections route into the same discovery pages.
- **State → city → place navigation:** state pages are available for all 36 regions; Tamil Nadu has four initial city guides; every curated destination has a detail page.
- **Terra Atlas visual system:** warm paper surfaces, botanical forest-green actions and map boundaries, terracotta accents, DM Sans / DM Serif Display typography, redesigned discovery cards, search panels, globe HUD, and compatibility mode.

The current destination catalogue is a curated static TypeScript dataset. The discovery routes now include state pages for all 28 states and 8 Union Territories, four initial Tamil Nadu city guides (Thanjavur, Madurai, Tirunelveli, and Ooty), eleven source-linked attraction and excursion guides, five local food guides, ten credited Creative Commons photographs, and detail pages for the curated destination catalogue. A persistent database, live business data, accounts, provider marketplaces, bookings, and payments remain planned work; they should not be mistaken for working features.

## Local development

Requirements: Node.js 20.9 or later and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run lint
npm run build
```

## Cloudflare preview deployment

The Terra Atlas redesign is connected to the separate Cloudflare Pages project
[`walkabout-preview.pages.dev`](https://walkabout-preview.pages.dev). The project
builds the `feat/walkabout-editorial-atlas-redesign` branch as a static Next.js
export into `out/`. This preview project is isolated from the production
domain and from other Cloudflare Pages projects.

The repository keeps the same Next.js development workflow locally:

```bash
npm ci
npm run dev
```

For Cloudflare Pages, `next.config.ts` uses `output: "export"`,
`trailingSlash: true`, and unoptimized remote images. Cache Components and
partial prefetching are disabled because Next.js static export does not support
those two options. If WalkAbout later needs server-rendered or server-action
features, move the deployment to Cloudflare Workers using the supported Next.js
adapter rather than treating Pages as a full Next.js server.

## Product roadmap

See [docs/WALKABOUT_IMPLEMENTATION_ROADMAP.md](docs/WALKABOUT_IMPLEMENTATION_ROADMAP.md) for the staged product plan, architecture, data-trust requirements, release gates, and verification checklist. See [docs/PHASE_2_1_EDITORIAL_SOURCES_AND_IMAGE_CREDITS.md](docs/PHASE_2_1_EDITORIAL_SOURCES_AND_IMAGE_CREDITS.md) for the source register and photo licences. See [docs/WALKABOUT_DESIGN_SYSTEM.md](docs/WALKABOUT_DESIGN_SYSTEM.md) for the Terra Atlas palette, typography, and UI rules.

## Current product decisions

- **Brand:** WalkAbout
- **Tagline:** Explore India. Your Way.
- **Coverage:** India first — all 28 states and 8 Union Territories.
- **Initial objective:** destination discovery first, then trip planning; marketplace and booking capabilities follow only after reliable discovery content exists.

## Technology

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS
- Three.js, React Three Fiber, and Drei
- GeoJSON-based Indian regional geometry

## Data integrity

Do not present sample or curated prototype data as verified live information. Real-world opening hours, prices, provider details, ratings, availability, and routes must have a source and freshness/verification information before being presented as current facts.
