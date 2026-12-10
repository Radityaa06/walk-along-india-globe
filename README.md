# WALK ALONG — 3D India Globe Experience

A cinematic, interactive 3D satellite globe homepage for **WALK ALONG**, centered on India and built with Next.js, TypeScript, Three.js, React Three Fiber, and Drei.

## Features

- **Realistic 3D Satellite Earth**: Global Blue Marble terrain, bathymetry, elevation bump relief, ocean specular reflections, subtle drifting clouds, night city lights, and a custom Fresnel atmospheric glow.
- **4K India Regional Detail**: Smoothly blends 4096×4096 NASA `BlueMarble_ShadedRelief_Bathymetry` imagery over the Indian subcontinent (`4°N–39°N, 65°E–100°E`) as the camera descends.
- **Single-Spin Opening & Scroll-Driven Camera**: Spins once from space to center on India (`21.7°N, 79.0°E`), locks onto India, and lets mouse wheel / touch / keyboard scrolling smoothly fly from orbital space down to regional state views while preserving Earth's curvature.
- **Interactive 28 States & 8 Union Territories**: Curved 3D spherical ribbon boundaries and fill meshes from GeoJSON (`public/data/india-regions.json`) with hover highlights, boundary-scaled state names at overview zoom, and **Famous** + **Becoming Famous** place markers at close state zoom.
- **Destination Search**: Centered initial search bar (hidden on zoom-in) plus a slide-over Destination Search drawer with category and fame filters across all 36 Indian states and Union Territories.
- **WebGL Fallback**: Automatic compatibility satellite mode if WebGL is unavailable.

## Tech Stack

- Next.js 16 (App Router) & React 19
- TypeScript & Tailwind CSS
- Three.js, `@react-three/fiber`, `@react-three/drei`, `earcut`, `lucide-react`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
