# WalkAbout — India-first product and implementation roadmap

**Brand:** WalkAbout  
**Tagline:** Explore India. Your Way.  
**Initial product objective:** Discovery first  
**Geographic scope:** India — all 28 states and 8 Union Territories  
**Current codebase:** Next.js 16, React 19, TypeScript, Three.js, React Three Fiber, Tailwind CSS

## Product direction

WalkAbout is an India-focused destination discovery and trip-planning product. The 3D globe remains its signature entry point, not the whole product. The first release should make it easy to move from India-wide discovery to a state, a city, an attraction, and a useful local experience.

The launch sequence is:

1. A short WalkAbout brand introduction.
2. The existing interactive 3D Earth and India exploration.
3. Selection of one of India's 28 states or 8 Union Territories.
4. State-specific city and destination discovery.
5. A city homepage with unique attractions, food, stays, and local experiences.
6. Detailed destination pages and a practical local map.
7. Saved places and a lightweight trip planner.

Booking, payments, guide/agency marketplaces, and advanced AI are later phases. They must not delay the core discovery journey.

## Principles that protect the existing project

- Keep the current Three.js globe, satellite textures, GeoJSON state layer, camera rig, HUD, destination drawer, and WebGL compatibility view. Improve these in place; do not replace them with a generic travel template.
- Work on feature branches. Do not push experimental work directly to `main`.
- Preserve the existing scroll, keyboard, touch, hover, state selection, destination focus, search, and reset interactions while adding routing.
- Treat the URL as the durable navigation state once state and city pages are introduced. Browser back/forward and shareable links must work.
- Do not present seed content as verified live information. Every content record needs source, verification state, and last-checked date.
- External services must be clearly marked as not connected until credentials and a real integration are configured.
- Keep the interface responsive and usable without WebGL; the existing compatibility experience remains an important fallback.

## Current repository baseline

The existing implementation already contains:

- A shader-based satellite Earth with day, night, cloud, bump, water, and regional India relief textures.
- A scroll-driven orbital camera and a one-time India-centering spin.
- GeoJSON-backed boundaries and selection handling for 36 Indian regions.
- Search suggestions and a destination drawer with category and fame-tier filters.
- An existing WebGL fallback mode.
- Static TypeScript region metadata and a curated destination dataset.

The current implementation is a strong discovery prototype, not yet a full-stack platform. Destination content is static, and the repository does not yet provide city routes, a persistent content database, traveller accounts, provider dashboards, or booking/payment workflows.

## Phase 1 — Stabilize and formalize the existing experience

**Goal:** Make the current globe experience reliably branded as WalkAbout before adding major product surface area.

### Work items

1. Standardize all user-facing brand references to **WalkAbout** and the tagline **Explore India. Your Way.**
2. Fix undefined GLSL `smoothstep` usage. GLSL requires the first edge to be lower than the second; reversed edges can produce undefined results across GPU drivers.
3. Bound device pixel ratio to reduce fill-rate and memory pressure on high-density displays while retaining crisp rendering.
4. Detect WebGL context loss and restoration. Show the existing compatibility exploration UI while the 3D context is unavailable rather than leaving a silent black canvas.
5. Keep the current fallback experience, keyboard controls, scroll zoom, touch gestures, and state/destination selection intact.
6. Validate the globe on desktop and mobile, including the exact zoom range and state-selection states seen in the screen recording.
7. Record repeatable checks for shader compilation, texture loading, globe visibility, context loss, and fallback behavior.

### Acceptance criteria

- The site title, loader, HUD, fallback, and README all say WalkAbout.
- No reversed-edge `smoothstep` calls remain in the Earth shader.
- The 3D canvas remains visible during orbit, India approach, region zoom, and reset on supported devices.
- If the browser loses its WebGL context, users receive a usable compatibility experience and the app can return to 3D after restoration or a deliberate reload.
- Existing search, selection, and reset controls still work.
- Local `npm run lint` and `npm run build` pass. Browser-based verification is required for visual and WebGL behavior.

## Phase 2 — Build the state → city → destination journey

**Goal:** Turn the globe into a gateway to useful, navigable travel content.

### Route structure

- `/` — brand introduction and interactive India globe.
- `/india/[stateSlug]` — state discovery page.
- `/india/[stateSlug]/[citySlug]` — city homepage.
- `/places/[placeSlug]` — attraction, landmark, nature, or experience detail page.
- `/food/[foodSlug]` — local dish detail page.
- `/search` — unified discovery results.

### State pages

Each state page should include a concise introduction, capital, regions/cities, seasonal guidance, curated destinations, local food highlights, and links into city pages. State information should be data-driven and should not be duplicated as hard-coded page components.

### City pages

Each city homepage should have a distinct, data-driven set of:
- Hero image and city overview.
- Top attractions and neighbourhoods.
- Famous local food and food trails.
- Suggested experiences and culture.
- Accommodation discovery.
- Nearby destinations and transport context.
- A map/list toggle and clear filters.
- Save-to-trip actions.

### Destination detail pages

Use consistent structured sections: overview, photos with attribution, location, verified opening information where available, fee information where available, best season, nearby places, transport access, and practical visitor notes.

### Acceptance criteria

- Selecting a state in the globe opens its matching state route.
- Selecting a city opens a unique city page with city-specific data.
- Deep links load directly, and browser back/forward works.
- Empty, missing, and unverified data states are designed intentionally.
- No city displays another city's attractions, food, photos, or providers.

## Phase 2 — Initial discovery routes delivered

**Status:** First route implementation committed on `feat/walkabout-phase-2-discovery-routes`.

### Delivered in this slice

- State discovery pages generated for all 28 states and 8 Union Territories using the existing `REGION_METADATA` catalogue.
- A shared slug utility used by route generation and globe navigation.
- State pages show the region introduction, capital, suggested season, curated destination cards, and city guide counts.
- A searchable/filterable state explorer separates city guides from featured destinations.
- Four initial Tamil Nadu city guides: Thanjavur, Madurai, Tirunelveli, and Ooty.
- Curated destination detail pages for the existing destination catalogue, using the current record's coordinates and metadata.
- Globe state selection now navigates to the matching state guide; the WebGL compatibility view uses the same routes.
- City and destination pages include clear content-status notes so prototype content is not mistaken for live opening hours, prices, reviews, routing, or availability.

### Remaining within Phase 2

- Expand city guide coverage state by state after the initial Tamil Nadu pilot.
- Add richer, sourced city profiles and verified landmark detail to each guide.
- Add dedicated search-results pages and route-aware global search.
- Add test coverage for direct deep links, browser back/forward, missing slugs, and fallback navigation.
- Review the state and city content with a source and verification record before public launch.

### Acceptance criteria for the delivered slice

- All 36 state/UT slugs resolve to a state discovery page.
- The four initial Tamil Nadu city slugs resolve only under Tamil Nadu.
- Every curated destination ID resolves to a detail page.
- State selection from the globe, search drawer, or WebGL fallback enters the same state route.
- Unknown state, city, and destination slugs return a not-found response.
- City pages distinguish city content from destinations listed for the wider state.

## Phase 2.1 — Photo-led Tamil Nadu city guides delivered

**Status:** Implemented on `feat/walkabout-phase-2-1-photo-led-tamilnadu-guides`.

### Delivered

- Redesigned the four Tamil Nadu city pages as editorial discovery pages with a photo-led hero, distinct city positioning, state context, attraction cards, and local food cards.
- Added eleven source-linked attraction and excursion detail pages:
  - Thanjavur: Brihadeeswarar Temple, Thanjavur Maratha Palace, Saraswathi Mahal Library.
  - Madurai: Meenakshi Amman Temple, Thirumalai Nayak Palace.
  - Tirunelveli: Nellaiappar Temple, Agastiyar Falls / Papanasam, Manimuthar Waterfalls.
  - Ooty: Doddabetta Peak, Government Botanical Garden, Nilgiri Mountain Railway.
- Added five food detail pages:
  - Thanjavur: Thavala Adai.
  - Madurai: Jigarthanda and Kari Dosai.
  - Tirunelveli: Tirunelveli Halwa.
  - Ooty: Ooty Varkey.
- Added ten Wikimedia Commons photographs with visible creator, source-file, and Creative Commons licence attribution.
- Added image host allow-list entries for the two Wikimedia image hosts used by the selected thumbnails.
- Added a source register at `docs/PHASE_2_1_EDITORIAL_SOURCES_AND_IMAGE_CREDITS.md`.

### Editorial safeguards

- Official district / specialist sources are linked from the relevant place pages.
- Papanasam / Agastiyar Falls and Manimuthar Falls are explicitly described as regional day trips, not city-centre attractions. The Tirunelveli District page is the source for the approximate distances.
- The state-wide destination catalogue remains separately labelled; it is not presented as though every listed place is inside the selected city.
- No unverified restaurant, hotel, shop, opening hour, ticket price, rating, review, route ETA, or availability is fabricated.
- Where a suitable licensed photograph was not established, the interface displays a designed editorial fallback instead of an unrelated stock image.
- Ooty Varkey's GI status is linked to the Intellectual Property India application record; that status does not imply that every seller is an authorised producer.

### Remaining before broader city expansion

- Check every image URL and responsive crop in real desktop/mobile browsers.
- Confirm photo credits remain readable at all breakpoints.
- Review editorial copy and source links with local subject-matter review before public launch.
- Expand image and attraction coverage only when the exact subject and reuse licence are verified.
- Connect the content records to a versioned editorial workflow in Phase 3.

## Phase 2.2 — Terra Atlas visual redesign

**Status:** Implemented on `feat/walkabout-editorial-atlas-redesign`.

### Visual direction

- Replaced the black-and-gold discovery palette with a warm editorial atlas system: paper backgrounds, deep botanical greens, terracotta accents, ochre highlights, and warm neutral borders.
- Updated display and interface typography to DM Serif Display and DM Sans; JetBrains Mono remains for geographic telemetry.
- Reworked shared discovery navigation, state and city heroes, destination cards, editorial detail layouts, source/photo credits, and responsive surfaces.
- Restyled the globe's wordmark, search input, result dropdown, phase telemetry, reset controls, destination drawer, map boundaries, and destination markers.
- Matched the WebGL compatibility screen and initial loading overlay to the new system.
- Updated viewport/browser theme colour and added focus-visible, selection, and reduced-motion styling.
- Added `docs/WALKABOUT_DESIGN_SYSTEM.md` as the source of truth for palette, typography, component, and responsive rules.

### Preservation

- The 3D Earth, satellite textures, camera rig, scroll-driven navigation, GeoJSON state geometry, search behaviour, state/city/food/experience routes, and destination catalogue remain in place.
- The visual refresh does not add a live booking, map routing, pricing, ratings, or provider-data integration.
- All work remains on a feature branch; `main` is not modified.

### Release gate

- Lint and production build must pass.
- Review the globe home screen, search dropdown, destination drawer, fallback mode, state guide, city guide, food guide, and destination detail at desktop and mobile widths.
- Confirm photo attribution, keyboard focus, responsive overflow, and text contrast after visual QA.

## Phase 3 — Establish trustworthy content and data infrastructure

**Goal:** Replace static-only destination content with a maintainable source of truth.

### Recommended foundation

- PostgreSQL as the primary database.
- PostGIS for spatial queries and nearby-place search.
- A typed data-access/API layer between pages and the database.
- Object storage for owned media and uploaded provider documents.
- A content administration workflow for editorial review.

### Core entities

- State, city, district, neighbourhood.
- Destination / attraction / experience.
- Food item and food venue.
- Hotel / resort / homestay and room category.
- Guide, agency, provider verification.
- Images and media attribution.
- Source and verification record.
- User, saved place, trip, itinerary item.
- Review, report, and moderation action.

### Trust fields required for place and provider content

- `sourceName` and `sourceUrl` where available.
- `verificationStatus` (for example: unverified, pending, verified, rejected, stale).
- `lastVerifiedAt`.
- `updatedAt`.
- Media rights / attribution fields.
- Price type: actual, provider-supplied, estimated, or unavailable.
- Operating-hours source and freshness where operating hours are displayed.

Seed datasets may be used during development, but must be visibly treated as curated/demo data until checked. Never fabricate live ratings, review counts, opening hours, availability, routes, or confirmed prices.

## Phase 4 — Local maps, food discovery, and practical context

**Goal:** Help travellers understand what is around each destination.

### Maps

- Keep Three.js for the cinematic India globe.
- Use a dedicated local map engine such as MapLibre for city and destination maps.
- Display attractions, food venues, accommodation, transport hubs, and approved experiences as separate filterable layers.
- Add marker clustering, list/map switching, bounds search, and nearby-place queries.
- Use a real routing provider for road/walking directions and label travel time as provider-derived.
- Include required map data attribution and use a tile provider whose terms support production usage.

### Food discovery

Food is a first-class destination experience, not merely a restaurant filter. Build dish pages with regional context, photographs and attribution, venues known to serve the dish, approximate price bands, and map locations. Clearly distinguish a dish's cultural/heritage context from verified vendor availability.

### Acceptance criteria

- A place's map marker matches its stored coordinates.
- Nearby results are calculated by geography, not manually guessed.
- Map categories can be enabled and disabled.
- Routes and ETAs come from a real routing service.
- Estimated prices and unverified venue details are labelled.

## Phase 5 — Saved places and trip planning

**Goal:** Convert discovery into an actionable trip without requiring marketplace infrastructure.

### Features

- Traveller profile and saved destinations.
- Create, rename, duplicate, and delete a trip.
- Add, remove, and reorder itinerary stops.
- Day-by-day itinerary with map context.
- Traveller count, dates, interests, and travel style.
- Budget estimates split into transport, stay, food, activities, local travel, and contingency.
- Editable cost assumptions with per-person totals.
- Shareable trip links and printable/exportable itinerary.

### Acceptance criteria

- A trip persists across sessions for an authenticated user.
- Itinerary edits are saved and recoverable.
- Every unconfirmed cost is labelled as an estimate.
- The user can override suggested duration, order, and prices.

## Phase 6 — Authentication and provider marketplace

**Goal:** Add verified local supply only after discovery and trip planning are useful.

### Roles

- Traveller.
- Local guide.
- Travel agency.
- Accommodation provider.
- Platform administrator / moderator.

### Provider capabilities

Guides and agencies can create profiles, submit evidence, manage service details, availability, enquiries, packages, and booking requests. Accommodation providers can manage property details and room inventory only when an actual availability workflow is integrated.

### Admin capabilities

Manage content, users, submissions, provider verification, reports, reviews, and audit history. Verified badges must be assigned only after an administrator-approved verification process.

### Acceptance criteria

- Role-based access is enforced server-side, not only hidden in the UI.
- Sensitive provider documents are access-controlled.
- Admin actions are auditable.
- Provider profiles are not published as verified before approval.

## Phase 7 — Booking and payments

**Goal:** Add transactions only when the platform can reliably honour them.

- Integrate one supported payment provider in test mode first.
- Store booking status separately from payment status.
- Verify payment state through signed server-side webhooks.
- Use idempotency and server-side price calculations.
- Implement cancellations, refunds, receipts, and support workflows.
- Never mark a booking confirmed solely because the browser reports a success redirect.

**Release gate:** payment-provider test cases, webhook validation, duplicate-payment protection, refund testing, and operational support must all pass before live mode.

## Phase 8 — Intelligence, language, and scale

- AI-assisted itinerary drafting grounded in WalkAbout content and trusted external sources.
- Personalised destination recommendations with explainable factors.
- Weather context with timestamps and source labels.
- Indian-language UI and search.
- Voice search with a visible text alternative.
- Group trip collaboration.
- Offline saved trip details.
- Responsible tourism and accessibility information.
- Performance monitoring, analytics, caching, and content freshness workflows.

## Recommended technical boundaries

- **Frontend:** keep Next.js, React, TypeScript, Tailwind, and the existing Three.js globe.
- **Global discovery:** keep the current globe and GeoJSON layer.
- **Local maps:** MapLibre or an equivalent supported map client.
- **Backend:** Next.js server routes/actions or a separately deployable API, chosen after the data model is approved.
- **Database:** PostgreSQL + PostGIS.
- **Media:** object storage with explicit rights and attribution.
- **Payments:** one Indian payment provider, integrated server-side after the booking model is stable.
- **Hosting:** local development first; Cloudflare/OpenNext deployment only after local build and runtime checks pass.

Do not add all providers, APIs, or platform services in Phase 1. Select services only when the relevant product feature is ready and the account credentials, terms, and operational requirements are known.

## Phase 1 verification checklist

- [ ] Install dependencies from the committed lockfile.
- [ ] Start the local Next.js development server.
- [ ] Confirm all six textures load without 404s.
- [ ] Confirm the 3D Earth renders after the opening spin.
- [ ] Scroll from orbit to India and to the closest allowed zoom.
- [ ] Confirm state fills, outlines, labels, and pointer interactions remain aligned with the surface.
- [ ] Select a state from the globe and from search.
- [ ] Select a destination and confirm the camera focus and marker.
- [ ] Close the drawer and reset to India / orbital view.
- [ ] Verify the fallback with WebGL unavailable or context lost.
- [ ] Test desktop, narrow mobile, keyboard-only search, and touch gestures.
- [ ] Run `npm run lint` and `npm run build`.

## Scope discipline for the first public release

The first public release should be a trustworthy discovery and trip-planning product for a curated set of well-covered cities across India, with a data model that supports all 36 state/UT regions. It is better to provide accurate, useful depth for the cities that are covered than thin or invented content for every city in the country.

**Success metric:** a visitor can discover a place, understand why it is worth visiting, explore nearby local experiences, save it, and build a practical draft trip — without encountering fake availability, prices, reviews, or booking confirmations.
