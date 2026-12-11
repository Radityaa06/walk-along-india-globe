"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Landmark,
  MapPin,
  Search,
  Utensils,
} from "lucide-react";
import type { Destination } from "@/types/india";
import type { CityGuide } from "@/data/cities";

type DiscoveryFilter = "all" | "cities" | "places";

interface StateExplorerProps {
  stateSlug: string;
  stateName: string;
  cities: CityGuide[];
  destinations: Destination[];
}

export function StateExplorer({
  stateSlug,
  stateName,
  cities,
  destinations,
}: StateExplorerProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DiscoveryFilter>("all");

  const normalizedQuery = query.trim().toLowerCase();

  const matchingCities = useMemo(
    () =>
      cities.filter((city) => {
        if (!normalizedQuery) return true;
        return [
          city.name,
          city.descriptor,
          city.summary,
          ...city.focusAreas,
          ...city.foodHighlights,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [cities, normalizedQuery]
  );

  const matchingDestinations = useMemo(
    () =>
      destinations.filter((destination) => {
        if (!normalizedQuery) return true;
        return [
          destination.name,
          destination.category,
          destination.summary,
          destination.highlight,
          destination.fameTier,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    [destinations, normalizedQuery]
  );

  const showCities = filter !== "places";
  const showPlaces = filter !== "cities";
  const resultCount =
    (showCities ? matchingCities.length : 0) +
    (showPlaces ? matchingDestinations.length : 0);

  return (
    <section className="mt-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] text-[#d8bd79] uppercase">
            Explore the region
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7] sm:text-4xl">
            Find your next stop
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
            Search city guides and curated places in {stateName}. Choose a city for its own guide,
            or open a featured destination for a closer look.
          </p>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#d8bd79]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search in ${stateName}...`}
            aria-label={`Search cities and destinations in ${stateName}`}
            className="w-full rounded-full border border-white/12 bg-white/[0.045] py-3 pr-4 pl-11 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-[#d8bd79]/65 focus:bg-white/[0.07]"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {([
          ["all", "All discovery"],
          ["cities", "City guides"],
          ["places", "Featured places"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={`rounded-full border px-4 py-2 text-xs transition ${
              filter === value
                ? "border-[#d8bd79]/70 bg-[#d8bd79]/12 text-[#f0dca9]"
                : "border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25 hover:text-zinc-200"
            }`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto text-xs text-zinc-500" aria-live="polite">
          {resultCount} {resultCount === 1 ? "result" : "results"}
        </span>
      </div>

      {showCities && (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
              <Building2 className="h-4 w-4 text-[#d8bd79]" />
              City guides
            </div>
            <span className="text-[11px] text-zinc-500">{matchingCities.length} available</span>
          </div>

          {matchingCities.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {matchingCities.map((city, index) => (
                <Link
                  key={city.slug}
                  href={`/india/${stateSlug}/${city.slug}`}
                  className="group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#172537] via-[#101722] to-[#0a0e17] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#d8bd79]/45 hover:shadow-[0_18px_55px_rgba(0,0,0,0.28)]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-14 -right-12 h-40 w-40 rounded-full border border-white/8 bg-white/[0.025] transition group-hover:scale-110"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="rounded-full border border-[#d8bd79]/25 bg-[#d8bd79]/10 px-2.5 py-1 text-[9px] tracking-[0.15em] text-[#e4cd91] uppercase">
                      City guide 0{index + 1}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-zinc-500 transition group-hover:text-[#e4cd91]" />
                  </div>
                  <div className="relative mt-auto">
                    <h3 className="font-serif text-2xl text-[#faf4e7]">{city.name}</h3>
                    <p className="mt-1 text-xs text-[#d9bd7b]">{city.descriptor}</p>
                    <p className="mt-3 line-clamp-3 text-xs leading-5 text-zinc-400">
                      {city.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-[11px] text-zinc-200">
                      Explore city <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-7">
              <p className="text-sm text-zinc-200">
                {cities.length === 0
                  ? `City guides for ${stateName} are being curated.`
                  : "No city guides match this search."}
              </p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">
                You can still explore the featured destinations below. WalkAbout will add city
                guides as their content is researched and verified.
              </p>
            </div>
          )}
        </div>
      )}

      {showPlaces && (
        <div className="mt-9">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
              <Landmark className="h-4 w-4 text-[#d8bd79]" />
              Featured destinations
            </div>
            <span className="text-[11px] text-zinc-500">{matchingDestinations.length} curated</span>
          </div>

          {matchingDestinations.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {matchingDestinations.map((destination) => (
                <Link
                  key={destination.id}
                  href={`/places/${destination.id}`}
                  className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-[#d8bd79]/40 hover:bg-white/[0.045]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d8bd79]/20 bg-[#d8bd79]/8 text-[#d8bd79]">
                    {destination.category === "Spiritual" ? (
                      <Compass className="h-5 w-5" />
                    ) : destination.category === "Heritage" ? (
                      <Landmark className="h-5 w-5" />
                    ) : destination.category === "Culture" ? (
                      <Utensils className="h-5 w-5" />
                    ) : (
                      <MapPin className="h-5 w-5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#f7f2e7] group-hover:text-[#e8d39a]">
                        {destination.name}
                      </span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-zinc-500">
                        {destination.fameTier}
                      </span>
                    </span>
                    <span className="mt-1 block text-[11px] leading-5 text-zinc-400">
                      {destination.summary}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-[#d8bd79]">
                      Open destination <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-7 text-sm text-zinc-400">
              {destinations.length === 0
                ? `Featured destinations for ${stateName} are being curated.`
                : "No featured places match this search."}
            </div>
          )}
        </div>
      )}

      {resultCount === 0 && normalizedQuery && (
        <p className="mt-5 text-center text-xs text-zinc-500">
          No matches found. Try another city, attraction, category, or food highlight.
        </p>
      )}
    </section>
  );
}
