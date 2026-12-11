"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, MapPin, Search } from "lucide-react";
import { REGION_METADATA } from "@/data/destinations";
import { DestinationSearchDrawer } from "@/components/ui/DestinationSearchDrawer";
import type { Destination } from "@/types/india";
import { slugify } from "@/lib/slugs";

type WebGLFallbackProps = { reason?: "unsupported" | "context-lost" | "render-error" };

export function WebGLFallback({ reason = "unsupported" }: WebGLFallbackProps = {}) {
  const router = useRouter();
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedDestination] = useState<Destination | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const regions = Object.values(REGION_METADATA).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#020308] text-zinc-100">
      {/* Deep Space Ambient Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(52,124,225,0.24)_0%,rgba(12,24,52,0.16)_36%,rgba(2,3,8,1)_70%)]"
      />

      {/* Top Navigation */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 sm:px-8">
        <div>
          <span className="text-[10px] font-medium tracking-[0.28em] uppercase text-[#e5c158]">
            Explore India
          </span>
          <h1 className="mt-0.5 font-serif text-xl tracking-[0.24em] uppercase text-[#faf6ea] sm:text-2xl">
            WALKABOUT
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[#e5c158]/40 bg-[#060912]/80 px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#faf6ea] backdrop-blur-md hover:border-[#f5d061]"
        >
          <Search className="h-3.5 w-3.5 text-[#f5d061]" />
          <span>Explore Destinations</span>
        </button>
      </header>

      {/* Spherical Satellite Fallback Representation */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center px-6 pt-24 pb-16 text-center">
        <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border border-[#6cb2ff]/35 shadow-[0_0_80px_rgba(64,145,255,0.28),inset_-24px_-18px_50px_rgba(0,0,0,0.85)] sm:h-80 sm:w-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/textures/india-4k-relief.jpg"
            alt="Satellite view of India from space"
            className="h-full w-full scale-110 object-cover opacity-90"
          />
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,transparent_40%,rgba(2,4,10,0.8)_100%)]" />
        </div>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#e5c158]/30 bg-[#e5c158]/10 px-3.5 py-1 text-[10px] tracking-[0.18em] uppercase text-[#f5d061]">
          <Compass className="h-3 w-3" />
          <span>Compatibility Satellite Mode</span>
        </div>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-300">
          {reason === "unsupported"
            ? "This browser or device does not provide 3D WebGL acceleration. You can still explore all 28 states and 8 Union Territories in compatibility mode."
            : reason === "context-lost"
              ? "The browser interrupted the 3D graphics context. Your destination discovery remains available in compatibility mode while the globe attempts to recover."
              : "The 3D view encountered a rendering error. Continue exploring India in compatibility mode instead of seeing a blank screen."}
        </p>

        {/* Interactive 36 Region Pills */}
        <div className="mt-6 flex max-h-56 flex-wrap justify-center gap-2 overflow-y-auto px-2">
          {regions.map((region) => (
            <button
              key={region.name}
              type="button"
              onClick={() => router.push(`/india/${slugify(region.name)}`)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                selectedRegion === region.name
                  ? "border-[#f5d061] bg-[#e5c158]/20 text-[#ffe38e]"
                  : "border-white/12 bg-white/[0.04] text-zinc-200 hover:border-[#e5c158]/50 hover:text-[#f5d061]"
              }`}
            >
              <MapPin className="h-3 w-3 text-[#d4af37]" />
              {region.name}
            </button>
          ))}
        </div>
      </div>

      <DestinationSearchDrawer
        isOpen={isSearchOpen}
        selectedRegion={selectedRegion}
        selectedDestination={selectedDestination}
        onClose={() => setIsSearchOpen(false)}
        onSelectRegionByName={(name) => {
          if (name) {
            router.push(`/india/${slugify(name)}`);
          } else {
            setSelectedRegion(null);
          }
        }}
        onSelectDestination={(dest) => {
          router.push(`/places/${dest.id}`);
        }}
      />
    </div>
  );
}
