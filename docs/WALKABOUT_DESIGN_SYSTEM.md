# WalkAbout design system — Terra Atlas

**Visual direction:** a warm editorial travel atlas with the 3D globe as its signature entry point.

## Brand palette

| Token | Hex | Use |
|---|---|---|
| Paper | `#F3EFE6` | Main discovery page background |
| Paper deep | `#E9E2D5` | Secondary page surfaces |
| Surface | `#FFFDF8` | Cards, panels, menus |
| Surface soft | `#F9F6EF` | Search fields and supporting panels |
| Ink | `#213B33` | Primary text |
| Ink strong | `#152E27` | Headings |
| Forest | `#315B49` | Primary actions, map borders |
| Forest deep | `#1F4236` | Hover and selected states |
| Terracotta | `#BF684D` | Interaction accents and highlights |
| Ochre | `#BB9251` | Secondary accents |
| Sage | `#DFE7DC` | Selected surfaces and chips |
| Line | `#DED8CB` | Borders and separators |

## Typography

- **DM Serif Display:** editorial headlines and destination titles.
- **DM Sans:** navigation, body copy, labels, cards, forms, and controls.
- **JetBrains Mono:** coordinates, altitude, and technical telemetry.

## Component rules

- Discovery pages use paper backgrounds, surface cards, thin warm borders, and restrained terracotta accents.
- The primary action is forest green with white text. Secondary actions use a paper surface and a warm neutral border.
- Images use rounded rectangular frames; their author, source, and reuse licence remain visible.
- Search and filter panels use a light translucent surface with readable text and explicit focus states.
- The 3D globe remains satellite-led. State boundaries use forest green; famous and emerging destination pins use ochre and terracotta. Floating controls use warm, translucent glass surfaces.
- Compatibility mode uses the same paper, forest, and terracotta palette so it remains part of the same product.
- Loading, focus, hover, selected, disabled, and empty states must share the same tokens.

## Accessibility and responsive behaviour

- Keep visible keyboard focus and readable contrast.
- Do not rely on accent colour alone to distinguish a selected filter or state.
- Maintain touch targets suitable for mobile controls.
- Preserve reduced-motion preferences.
- Keep the desktop search drawer right-aligned and the mobile drawer bottom-anchored.
- Credits must remain readable at small breakpoints.

## Implementation

The design tokens and scoped page styling are in `src/app/globals.css`. The shared navigation, editorial cards, image frames, details, globe HUD, destination drawer, and compatibility screen consume these tokens. Update the tokens there before introducing one-off colour values.
