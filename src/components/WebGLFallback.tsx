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
    <div className="wa-fallback relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden">
      {/* Deep Space Ambient Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(49,91,73,0.13)_0%,rgba(223,231,220,0.28)_38%,rgba(243,239,230,0.94)_76%)]"
      />

      {/* Top Navigation */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div>
          <span className="text-[10px] font-bold tracking-[0.24em] uppercase text-[#bf684d]">
            Explore India
          </span>
          <h1 className="mt-0.5 font-serif text-2xl tracking-[0.04em] text-[#213b33] sm:text-3xl">
            WALKABOUT
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="wa-primary-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-semibold tracking-[0.1em] uppercase"
        >
          <Search className="h-3.5 w-3.5 text-[#bf684d]" />
          <span>Explore Destinations</span>
        </button>
      </header>

      {/* Spherical Satellite Fallback Representation */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center px-6 pt-24 pb-16 text-center">
        <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border border-[#315b49]/35 shadow-[0_0_80px_rgba(49,91,73,0.18),inset_-24px_-18px_50px_rgba(0,0,0,0.85)] sm:h-80 sm:w-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/textures/india-4k-relief.jpg"
            alt="Satellite view of India from space"
            className="h-full w-full scale-110 object-cover opacity-90"
          />
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,transparent_40%,rgba(20,43,34,0.42)_100%)]" />
        </div>

        <div className="wa-fallback-pill mt-7 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase">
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
              className={`wa-region-pill inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                selectedRegion === region.name
                  ? "border-[#bf684d] bg-[#315b49]/20 text-[#1f4236]"
                  : "border-white/12 bg-white/[0.04] text-zinc-200 hover:border-[#315b49]/50 hover:text-[#bf684d]"
              }`}
            >
              <MapPin className="h-3 w-3 text-[#bf684d]" />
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
