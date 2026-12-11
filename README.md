# WalkAbout — Explore India. Your Way.

WalkAbout is an India-first travel discovery experience. Its signature entry point is an interactive 3D Earth that lets visitors explore India's 28 states and 8 Union Territories before moving into destination discovery.

## Current implementation

The current repository is the **globe and discovery foundation**, not yet the complete travel marketplace.

- **3D satellite Earth:** day/night imagery, cloud layer, global relief, regional India detail, and atmospheric shading.
- **India exploration:** one-time orbital introduction, scroll-driven camera movement, and India-centered focus.
- **36 region layer:** GeoJSON-backed state and Union Territory fills, outlines, hover states, and selection.
- **Destination search:** region and destination search, category filtering, and Famous / Becoming Famous discovery filters.
- **Destination focus:** selecting a state or curated destination moves the camera to its geographic coordinates.
- **Compatibility mode:** a searchable state and destination experience remains available when 3D WebGL cannot be used or is interrupted.

The current destination catalogue is a curated static TypeScript dataset. City-specific routes, a persistent database, live business data, accounts, provider marketplaces, bookings, and payments are planned work; they should not be mistaken for working features in this prototype.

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

## Product roadmap

See [docs/WALKABOUT_IMPLEMENTATION_ROADMAP.md](docs/WALKABOUT_IMPLEMENTATION_ROADMAP.md) for the staged product plan, architecture, data-trust requirements, release gates, and verification checklist.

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
