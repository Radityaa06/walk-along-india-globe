"use client";

import { useMemo, useState } from "react";
import {
  Compass,
  MapPin,
  Mountain,
  Search,
  Sparkles,
  X,
  ArrowUpRight,
} from "lucide-react";
import { DESTINATIONS, REGION_METADATA } from "@/data/destinations";
import type { Destination, DestinationCategory, FameTier } from "@/types/india";

interface DestinationSearchDrawerProps {
  isOpen: boolean;
  selectedRegion: string | null;
  selectedDestination: Destination | null;
  onClose: () => void;
  onSelectRegionByName: (regionName: string | null) => void;
  onSelectDestination: (destination: Destination) => void;
}

const CATEGORIES: Array<"All" | DestinationCategory> = [
  "All",
  "Mountains",
  "Heritage",
  "Coast",
  "Spiritual",
  "Wildlife",
  "Culture",
];

const FAME_FILTERS: Array<"All" | FameTier> = ["All", "Famous", "Becoming Famous"];

export function DestinationSearchDrawer({
  isOpen,
  selectedRegion,
  selectedDestination,
  onClose,
  onSelectRegionByName,
  onSelectDestination,
}: DestinationSearchDrawerProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"All" | DestinationCategory>("All");
  const [fameFilter, setFameFilter] = useState<"All" | FameTier>("All");

  const regionMeta = selectedRegion ? REGION_METADATA[selectedRegion] : null;
  const allRegions = useMemo(
    () => Object.values(REGION_METADATA).sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const matchingRegions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || selectedRegion) return [];
    return allRegions.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.capital.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q)
    );
  }, [allRegions, query, selectedRegion]);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((dest) => {
      if (selectedRegion && dest.regionName !== selectedRegion) return false;
      if (activeCategory !== "All" && dest.category !== activeCategory) return false;
      if (fameFilter !== "All" && dest.fameTier !== fameFilter) return false;
      if (!q) return true;
      return (
        dest.name.toLowerCase().includes(q) ||
        dest.regionName.toLowerCase().includes(q) ||
        dest.summary.toLowerCase().includes(q) ||
        dest.highlight.toLowerCase().includes(q) ||
        dest.category.toLowerCase().includes(q) ||
        dest.fameTier.toLowerCase().includes(q)
      );
    });
  }, [selectedRegion, activeCategory, fameFilter, query]);

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Destination Search"
      className="fixed inset-x-3 bottom-3 top-auto z-40 flex max-h-[72vh] flex-col overflow-hidden rounded-2xl border border-[#e5c158]/25 bg-[#050810]/95 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.88)] sm:inset-x-auto sm:right-6 sm:top-20 sm:bottom-6 sm:w-[390px] sm:max-h-none"
    >
      {/* Header */}
      <div className="border-b border-white/10 px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#e5c158]/40 bg-[#e5c158]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] uppercase text-[#f5d061]">
                <Sparkles className="h-2.5 w-2.5" />
                {regionMeta ? regionMeta.type : "All India · 36 Regions"}
              </span>
              {selectedRegion && (
                <button
                  type="button"
                  onClick={() => onSelectRegionByName(null)}
                  className="text-[11px] text-zinc-400 underline-offset-4 hover:text-[#f5d061] hover:underline"
                >
                  All Regions
                </button>
              )}
            </div>

            <h2 className="mt-2 font-serif text-2xl font-normal tracking-wide text-[#faf6ea]">
              {regionMeta ? regionMeta.name : "Discover India"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination search"
            className="rounded-full border border-white/10 bg-white/5 p-1.5 text-zinc-400 transition hover:border-[#e5c158]/40 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {regionMeta ? (
          <div className="mt-2 space-y-2">
            <p className="text-xs leading-relaxed text-zinc-300/90">{regionMeta.tagline}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
              <span>
                Capital: <strong className="font-medium text-zinc-200">{regionMeta.capital}</strong>
              </span>
              <span>
                Best Season:{" "}
                <strong className="font-medium text-[#e5c158]">{regionMeta.bestSeason}</strong>
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            Search any Indian state, Union Territory, or iconic landscape to fly directly across the
            globe.
          </p>
        )}

        {/* Search Input */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#d4af37]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              selectedRegion
                ? `Search destinations in ${selectedRegion}...`
                : "Search state, UT, mountain, coast, or heritage..."
            }
            className="w-full rounded-xl border border-white/12 bg-white/[0.04] py-2.5 pr-9 pl-9 text-xs text-white placeholder:text-zinc-500 focus:border-[#e5c158]/60 focus:bg-white/[0.06] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Famous vs Becoming Famous Filter */}
        <div className="mt-3 flex gap-1.5">
          {FAME_FILTERS.map((tier) => {
            const active = fameFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setFameFilter(tier)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition ${
                  active
                    ? tier === "Becoming Famous"
                      ? "border border-teal-400/60 bg-teal-400/15 text-teal-200"
                      : "border border-[#f5d061]/60 bg-[#e5c158]/20 text-[#ffe38e]"
                    : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                }`}
              >
                {tier}
              </button>
            );
          })}
        </div>

        {/* Category Filter Pills */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition ${
                  active
                    ? "border border-[#f5d061]/60 bg-[#e5c158]/20 text-[#ffe38e]"
                    : "border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Results */}
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {/* Matching State/UT quick jump chips when searching All India */}
        {matchingRegions.length > 0 && (
          <div className="space-y-2 pb-1">
            <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-zinc-400">
              Matching Regions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matchingRegions.slice(0, 8).map((r) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => onSelectRegionByName(r.name)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5c158]/30 bg-[#e5c158]/10 px-2.5 py-1 text-[11px] text-[#f7df94] transition hover:border-[#f5d061] hover:bg-[#e5c158]/20"
                >
                  <Compass className="h-3 w-3" />
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick state selector strip when browsing All India without a search query */}
        {!selectedRegion && !query && (
          <div className="space-y-2 pb-1">
            <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.16em] uppercase text-zinc-400">
              <span>28 States &amp; 8 Union Territories</span>
              <span className="text-[#d4af37]">Tap to Focus</span>
            </div>
            <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto pr-1">
              {allRegions.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => onSelectRegionByName(r.name)}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300 transition hover:border-[#e5c158]/50 hover:bg-[#e5c158]/10 hover:text-[#f5d061]"
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Destination Cards */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.16em] uppercase text-zinc-400">
            <span>
              {selectedRegion ? `Curated Places in ${selectedRegion}` : "Featured Destinations"}
            </span>
            <span>{filteredDestinations.length} found</span>
          </div>

          {filteredDestinations.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 text-center text-xs text-zinc-400">
              No destinations match that filter. Try clearing the search or choosing another
              category.
            </div>
          ) : (
            filteredDestinations.map((dest) => {
              const isSelected = selectedDestination?.id === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onSelectDestination(dest)}
                  className={`group w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? "border-[#f5d061]/70 bg-[#e5c158]/12 shadow-[0_0_25px_rgba(229,193,88,0.12)]"
                      : "border-white/10 bg-white/[0.025] hover:border-[#e5c158]/40 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-[#e5c158]">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[8px] font-semibold tracking-wider ${
                            dest.fameTier === "Famous"
                              ? "bg-[#e5c158]/20 text-[#ffe38e]"
                              : "bg-teal-400/15 text-teal-300"
                          }`}
                        >
                          {dest.fameTier}
                        </span>
                        <span>{dest.category}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-base text-[#faf6ea] group-hover:text-[#ffe38e]">
                        {dest.name}
                      </h3>
                    </div>
                    <span className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-zinc-300">
                      <Mountain className="h-2.5 w-2.5 text-[#d4af37]" />
                      {dest.elevation}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300/85">{dest.summary}</p>

                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-400">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <MapPin className="h-3 w-3 text-[#d4af37]" />
                      {dest.lat.toFixed(2)}°N, {dest.lon.toFixed(2)}°E
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#f5d061] opacity-80 group-hover:opacity-100">
                      Locate on Globe
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
