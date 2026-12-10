"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Compass,
  MapPin,
  Minimize2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { DESTINATIONS, REGION_METADATA } from "@/data/destinations";
import type { Destination } from "@/types/india";

export interface TelemetryDomTargets {
  updateTelemetryText: (altText: string, mobileAltText: string, coordsText: string) => void;
  setPromptText: (text: string) => void;
}

interface WalkAlongHUDProps {
  phaseIndex: number;
  showReset: boolean;
  showSpaceSearch: boolean;
  showStatePrompt: boolean;
  showScrollHint: boolean;
  selectedRegion: string | null;
  onRegisterTelemetryDom: (targets: TelemetryDomTargets | null) => void;
  onOpenSearch: () => void;
  onResetView: () => void;
  onJumpToProgress: (progress: number) => void;
  onPickRegionFromSearch: (regionName: string) => void;
  onPickDestinationFromSearch: (destination: Destination) => void;
}

const JOURNEY_PHASES = [
  { label: "Orbit", title: "Deep Space Orbit", target: 0.08 },
  { label: "Approach", title: "Orbital Approach", target: 0.36 },
  { label: "Subcontinent", title: "Indian Subcontinent", target: 0.68 },
  { label: "Regions", title: "States & Union Territories", target: 0.92 },
];

export function WalkAlongHUD({
  phaseIndex,
  showReset,
  showSpaceSearch,
  showStatePrompt,
  showScrollHint,
  selectedRegion,
  onRegisterTelemetryDom,
  onOpenSearch,
  onResetView,
  onJumpToProgress,
  onPickRegionFromSearch,
  onPickDestinationFromSearch,
}: WalkAlongHUDProps) {
  const altitudeRef = useRef<HTMLSpanElement | null>(null);
  const coordsRef = useRef<HTMLSpanElement | null>(null);
  const mobileAltRef = useRef<HTMLSpanElement | null>(null);
  const promptRegionRef = useRef<HTMLSpanElement | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);

  useEffect(() => {
    onRegisterTelemetryDom({
      updateTelemetryText: (altText, mobileAltText, coordsText) => {
        if (altitudeRef.current) altitudeRef.current.textContent = altText;
        if (mobileAltRef.current) mobileAltRef.current.textContent = mobileAltText;
        if (coordsRef.current) coordsRef.current.textContent = coordsText;
      },
      setPromptText: (text) => {
        if (promptRegionRef.current) promptRegionRef.current.textContent = text;
      },
    });
    return () => onRegisterTelemetryDom(null);
  }, [onRegisterTelemetryDom]);

  const allRegions = useMemo(
    () => Object.values(REGION_METADATA).sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        regions: allRegions.slice(0, 5),
        destinations: DESTINATIONS.slice(0, 4),
      };
    }
    const regions = allRegions
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.capital.toLowerCase().includes(q) ||
          r.tagline.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const destinations = DESTINATIONS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.regionName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.highlight.toLowerCase().includes(q)
    ).slice(0, 5);

    return { regions, destinations };
  }, [allRegions, searchQuery]);

  const activePhase = JOURNEY_PHASES[phaseIndex] ?? JOURNEY_PHASES[0];
  const showDropdown = showSpaceSearch && (isInputFocused || searchQuery.trim().length > 0);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Subtle Top & Bottom Edge Vignettes for crisp readability over snowy Himalayas */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-32 bg-gradient-to-b from-[#020308]/80 via-[#020308]/35 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#020308]/85 via-[#020308]/40 to-transparent"
      />

      {/* Top Bar */}
      <header className="relative z-10 flex items-start justify-between gap-4 p-5 sm:p-8">
        {/* WALK ALONG Brand Identity */}
        <div className="pointer-events-auto select-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-gradient-to-r from-[#f5d061] to-transparent" />
            <span className="text-[10px] font-medium tracking-[0.28em] uppercase text-[#f5d061]">
              Explore India
            </span>
          </div>
          <h1 className="mt-1 font-serif text-xl font-normal tracking-[0.24em] uppercase text-[#faf6ea] sm:text-2xl">
            WALK ALONG
          </h1>
        </div>

        {/* Dead-Center Search Engine (visible before zooming in; disappears on zoom) */}
        {showSpaceSearch && (
          <div
            data-search-overlay="true"
            className="pointer-events-auto fixed top-1/2 left-1/2 z-30 w-[min(90vw,480px)] -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#f5d061]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => {
                  setTimeout(() => setIsInputFocused(false), 160);
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Indian states, UTs or destinations..."
                aria-label="Search Indian states, Union Territories, or destinations"
                className="w-full rounded-full border border-[#e5c158]/55 bg-[#060912]/88 py-3 pr-10 pl-11 text-xs sm:text-sm text-[#faf6ea] placeholder:text-zinc-300/80 shadow-[0_16px_50px_rgba(0,0,0,0.85)] focus:border-[#f5d061] focus:bg-[#060912]/95 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-4 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {showDropdown && (
              <div className="mt-2.5 max-h-72 overflow-y-auto rounded-2xl border border-[#e5c158]/35 bg-[#060912]/96 p-2 shadow-[0_24px_70px_rgba(0,0,0,0.92)]">
                {searchResults.regions.length > 0 && (
                  <div className="mb-1.5">
                    <div className="px-2.5 py-1 text-[9px] font-medium tracking-[0.18em] uppercase text-[#d4af37]">
                      States &amp; Union Territories
                    </div>
                    {searchResults.regions.map((region) => (
                      <button
                        key={region.name}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          onPickRegionFromSearch(region.name);
                          setSearchQuery("");
                          setIsInputFocused(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs text-zinc-100 transition hover:bg-[#e5c158]/15 hover:text-[#ffe38e]"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <Sparkles className="h-3 w-3 text-[#f5d061]" />
                          {region.name}
                        </span>
                        <span className="text-[9px] tracking-wider uppercase text-zinc-400">
                          {region.type === "Union Territory" ? "UT" : "State"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.destinations.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 text-[9px] font-medium tracking-[0.18em] uppercase text-[#d4af37]">
                      Famous &amp; Becoming Famous Places
                    </div>
                    {searchResults.destinations.map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          onPickDestinationFromSearch(dest);
                          setSearchQuery("");
                          setIsInputFocused(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs text-zinc-200 transition hover:bg-[#e5c158]/15 hover:text-[#ffe38e]"
                      >
                        <span className="inline-flex items-center gap-2 truncate">
                          <MapPin
                            className={`h-3 w-3 shrink-0 ${
                              dest.fameTier === "Famous" ? "text-[#f5d061]" : "text-teal-300"
                            }`}
                          />
                          <span className="truncate">{dest.name}</span>
                        </span>
                        <span className="ml-2 shrink-0 text-[10px] text-zinc-400">
                          {dest.regionName} ·{" "}
                          <span
                            className={
                              dest.fameTier === "Famous" ? "text-[#f5d061]" : "text-teal-300"
                            }
                          >
                            {dest.fameTier === "Famous" ? "Famous" : "Rising"}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.regions.length === 0 &&
                  searchResults.destinations.length === 0 && (
                    <div className="px-3 py-3 text-center text-xs text-zinc-400">
                      No matching Indian states or destinations found.
                    </div>
                  )}
              </div>
            )}
          </div>
        )}

        {/* Top-Right: Selected State Chip & Minimal Zoom-Out Icon */}
        <div className="pointer-events-auto flex items-start gap-2.5">
          {!showSpaceSearch && selectedRegion && (
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 rounded-full border border-[#e5c158]/45 bg-[#060912]/88 px-3.5 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#faf6ea] shadow-lg transition hover:border-[#f5d061]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#f5d061]" />
              <span>{selectedRegion}</span>
            </button>
          )}

          {showReset && (
            <button
              type="button"
              onClick={onResetView}
              aria-label="Zoom out to Earth view"
              title="Zoom out to Earth view"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#050810]/85 text-zinc-100 shadow-lg transition hover:border-[#e5c158]/60 hover:text-[#ffe38e]"
            >
              <Minimize2 className="h-4 w-4 text-[#f5d061]" />
            </button>
          )}
        </div>
      </header>

      {/* Bottom Telemetry & Scroll/Selection Cue */}
      <footer className="relative z-10 flex items-end justify-between gap-4 p-5 sm:p-8">
        {/* Orbital Telemetry & Altitude Rail */}
        <div className="pointer-events-auto hidden space-y-2.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:block">
          <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.2em] uppercase text-[#f5d061]">
            <Compass className="h-3 w-3" />
            <span>{activePhase.title}</span>
          </div>

          <div className="flex items-center gap-2">
            {JOURNEY_PHASES.map((phase, idx) => {
              const active = idx === phaseIndex;
              const passed = idx < phaseIndex;
              return (
                <button
                  key={phase.label}
                  type="button"
                  onClick={() => onJumpToProgress(phase.target)}
                  className="group flex flex-col items-start gap-1 text-left"
                >
                  <span
                    className={`h-[2px] w-9 rounded-full transition-all duration-300 ${
                      active
                        ? "bg-[#f5d061] shadow-[0_0_8px_rgba(245,208,97,0.75)]"
                        : passed
                        ? "bg-[#e5c158]/55 group-hover:bg-[#e5c158]/85"
                        : "bg-white/20 group-hover:bg-white/40"
                    }`}
                  />
                  <span
                    className={`text-[9px] tracking-[0.14em] uppercase transition ${
                      active ? "text-zinc-100" : "text-zinc-400 group-hover:text-zinc-200"
                    }`}
                  >
                    {phase.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 font-mono text-[10px] text-zinc-300">
            <span ref={altitudeRef}>ALT 17,800 KM</span>
            <span ref={coordsRef}>21.70°N · 79.00°E</span>
          </div>
        </div>

        {/* Center Scroll / Selection Cue */}
        <div className="mx-auto flex flex-col items-center text-center sm:mx-0">
          {showScrollHint && (
            <div className="flex flex-col items-center gap-2 transition-opacity duration-700">
              <span className="text-[10px] font-medium tracking-[0.26em] uppercase text-zinc-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                Scroll to approach India
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5c158]/45 bg-[#050810]/80">
                <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#f5d061]" />
              </div>
            </div>
          )}

          {showStatePrompt && (
            <div className="rounded-full border border-[#e5c158]/35 bg-[#050810]/88 px-4 py-1.5 text-[10px] tracking-[0.18em] uppercase text-zinc-100 shadow-lg">
              <span ref={promptRegionRef}>Select any Indian State or Union Territory</span>
            </div>
          )}
        </div>

        <span ref={mobileAltRef} className="font-mono text-[10px] text-zinc-300 sm:hidden">
          17,800 KM
        </span>
      </footer>
    </div>
  );
}
