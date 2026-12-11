import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Compass, MapPin, Sun } from "lucide-react";
import { REGION_METADATA, DESTINATIONS } from "@/data/destinations";
import { getCitiesForRegion } from "@/data/cities";
import { DiscoveryHeader } from "@/components/discovery/DiscoveryHeader";
import { StateExplorer } from "@/components/discovery/StateExplorer";
import { slugify } from "@/lib/slugs";

export const dynamicParams = false;

type StatePageProps = {
  params: Promise<{ stateSlug: string }>;
};

function getRegionBySlug(stateSlug: string) {
  return Object.values(REGION_METADATA).find(
    (region) => slugify(region.name) === stateSlug
  );
}

export function generateStaticParams() {
  return Object.values(REGION_METADATA).map((region) => ({
    stateSlug: slugify(region.name),
  }));
}

export async function generateMetadata({ params }: StatePageProps): Promise<Metadata> {
  const { stateSlug } = await params;
  const region = getRegionBySlug(stateSlug);

  if (!region) {
    return { title: "Region not found | WalkAbout" };
  }

  return {
    title: `${region.name} travel guide | WalkAbout`,
    description: `Discover cities, featured destinations, and local experiences in ${region.name} with WalkAbout.`,
  };
}

export default async function StateDiscoveryPage({ params }: StatePageProps) {
  const { stateSlug } = await params;
  const region = getRegionBySlug(stateSlug);

  if (!region) notFound();

  const cities = getCitiesForRegion(region.name);
  const destinations = DESTINATIONS.filter(
    (destination) => destination.regionName === region.name
  );

  return (
    <main className="min-h-screen bg-[#070a11] text-zinc-100">
      <DiscoveryHeader currentLabel={region.name} />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-zinc-500">
          <Link href="/" className="transition hover:text-[#e8d39a]">India globe</Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-300">{region.name}</span>
        </nav>

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#182536] via-[#101823] to-[#0a0e17] px-6 py-9 sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/8 bg-white/[0.025]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-44 right-32 h-72 w-72 rounded-full border border-[#d8bd79]/15" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d8bd79]/30 bg-[#d8bd79]/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#e8d39a] uppercase">
                <Compass className="h-3 w-3" />
                India · {region.type}
              </div>
              <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[0.98] text-[#faf4e7] sm:text-7xl">
                {region.name}
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
                {region.tagline}. Discover the cities and places that make this region worth exploring.
              </p>
              <Link
                href="#discover"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#e2c783] px-5 py-3 text-xs font-semibold text-[#17140d] transition hover:bg-[#f0dca9]"
              >
                Explore {region.name} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <MapPin className="h-4 w-4 text-[#d8bd79]" />
                <p className="mt-3 text-[10px] tracking-[0.15em] text-zinc-500 uppercase">Capital</p>
                <p className="mt-1 text-sm font-medium text-zinc-100">{region.capital}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <Sun className="h-4 w-4 text-[#d8bd79]" />
                <p className="mt-3 text-[10px] tracking-[0.15em] text-zinc-500 uppercase">Suggested season</p>
                <p className="mt-1 text-sm font-medium text-zinc-100">{region.bestSeason}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="discover" className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-2xl font-serif text-[#f5e7c4]">{cities.length}</p>
            <p className="mt-1 text-xs text-zinc-500">City guides currently available</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-2xl font-serif text-[#f5e7c4]">{destinations.length}</p>
            <p className="mt-1 text-xs text-zinc-500">Featured destinations in this region</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-2xl font-serif text-[#f5e7c4]">36</p>
            <p className="mt-1 text-xs text-zinc-500">Indian states and Union Territories in WalkAbout</p>
          </div>
        </section>

        <StateExplorer
          stateSlug={stateSlug}
          stateName={region.name}
          cities={cities}
          destinations={destinations}
        />

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-zinc-500">
            WalkAbout is expanding city guides region by region. Content is curated progressively.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#d8bd79] transition hover:text-[#f0dca9]">
            Return to interactive India globe <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </main>
  );
}
