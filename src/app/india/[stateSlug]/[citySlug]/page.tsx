import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Compass, MapPin, Train } from "lucide-react";
import { CITY_GUIDES } from "@/data/cities";
import { DESTINATIONS, REGION_METADATA } from "@/data/destinations";
import {
  getAttractionsForCity,
  getCityEditorial,
  getFoodForCity,
} from "@/data/city-editorial";
import { DiscoveryHeader } from "@/components/discovery/DiscoveryHeader";
import { EditorialCard } from "@/components/discovery/EditorialCard";
import { EditorialImage } from "@/components/discovery/EditorialImage";
import { slugify } from "@/lib/slugs";

type CityPageProps = {
  params: Promise<{ stateSlug: string; citySlug: string }>;
};

function getCity(stateSlug: string, citySlug: string) {
  return CITY_GUIDES.find(
    (city) => city.slug === citySlug && slugify(city.regionName) === stateSlug
  );
}

export function generateStaticParams() {
  return CITY_GUIDES.map((city) => ({
    stateSlug: slugify(city.regionName),
    citySlug: city.slug,
  }));
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { stateSlug, citySlug } = await params;
  const city = getCity(stateSlug, citySlug);

  if (!city) return { title: "City guide not found | WalkAbout" };

  return {
    title: `${city.name}, ${city.regionName} | WalkAbout`,
    description: `${city.summary} Explore places, regional food, and visitor information with WalkAbout.`,
  };
}

export default async function CityGuidePage({ params }: CityPageProps) {
  const { stateSlug, citySlug } = await params;
  const city = getCity(stateSlug, citySlug);
  const editorial = getCityEditorial(citySlug);

  if (!city || !editorial) notFound();

  const region = REGION_METADATA[city.regionName];
  const attractions = getAttractionsForCity(citySlug);
  const foods = getFoodForCity(citySlug);
  const stateDestinations = DESTINATIONS.filter(
    (destination) => destination.regionName === city.regionName
  );

  return (
    <main className="min-h-screen bg-[#070a11] text-zinc-100">
      <DiscoveryHeader currentLabel={city.name} />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
          <Link href="/" className="hover:text-[#e8d39a]">India globe</Link>
          <span>/</span>
          <Link href={`/india/${stateSlug}`} className="hover:text-[#e8d39a]">{city.regionName}</Link>
          <span>/</span>
          <span className="text-zinc-300">{city.name}</span>
        </nav>

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#24364b] via-[#121d2a] to-[#090d15] p-5 sm:p-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(380px,1.1fr)] lg:items-center">
            <div className="py-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#d8bd79]/30 bg-[#d8bd79]/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#e8d39a] uppercase">
                <Compass className="h-3 w-3" />
                {editorial.kicker}
              </span>
              <h1 className="mt-5 font-serif text-5xl leading-[0.96] text-[#faf4e7] sm:text-7xl">{city.name}</h1>
              <p className="mt-3 text-sm tracking-[0.08em] text-[#e0c98f]">{city.descriptor}</p>
              <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-300">{editorial.intro}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {city.focusAreas.map((area) => (
                  <span key={area} className="rounded-full border border-white/12 bg-black/15 px-3 py-1.5 text-[10px] text-zinc-300">{area}</span>
                ))}
              </div>
            </div>
            <EditorialImage photo={editorial.hero} aspect="hero" priority />
          </div>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-[10px] tracking-[0.16em] text-zinc-500 uppercase">State</p>
            <p className="mt-2 text-sm font-medium text-zinc-100">{city.regionName}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-[10px] tracking-[0.16em] text-zinc-500 uppercase">State capital</p>
            <p className="mt-2 text-sm font-medium text-zinc-100">{region?.capital ?? "See state guide"}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-[10px] tracking-[0.16em] text-zinc-500 uppercase">Suggested regional season</p>
            <p className="mt-2 text-sm font-medium text-zinc-100">{region?.bestSeason ?? "Check local conditions"}</p>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">Places to explore</p>
              <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7] sm:text-4xl">Start with the landmarks</h2>
              <p className="mt-2 max-w-2xl text-xs leading-6 text-zinc-500">
                City-level and nearby regional places are identified separately in each guide. Check source links for current visitor information.
              </p>
            </div>
            <span className="text-[11px] text-zinc-500">{attractions.length} editorial guides</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {attractions.map((item) => (
              <EditorialCard key={item.slug} kind="attraction" item={item} />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">Food and local identity</p>
              <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7] sm:text-4xl">Taste the city</h2>
              <p className="mt-2 max-w-2xl text-xs leading-6 text-zinc-500">
                Regional dishes and food traditions are introduced with source notes. No restaurant listing or live availability is implied.
              </p>
            </div>
            <span className="text-[11px] text-zinc-500">{foods.length} food guides</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {foods.map((item) => (
              <EditorialCard key={item.slug} kind="food" item={item} />
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#182537] to-[#0d121b] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#d8bd79] uppercase">
              <MapPin className="h-4 w-4" />
              Plan your visit
            </div>
            <h2 className="mt-3 font-serif text-2xl text-[#f7f2e7]">Build a day around what matters to you</h2>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-zinc-400">
              Start with one major place, add a local food experience, and leave room for travel between stops. WalkAbout does not yet calculate live routes, traffic, opening hours, ticket prices, or venue availability.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-zinc-300">Heritage</span>
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-zinc-300">Local food</span>
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-zinc-300">Nearby excursions</span>
            </div>
          </div>
          <aside className="rounded-2xl border border-[#d8bd79]/20 bg-[#d8bd79]/[0.045] p-6">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#d8bd79] uppercase">
              <Train className="h-4 w-4" />
              Editorial note
            </div>
            <h2 className="mt-3 text-sm font-medium text-zinc-100">Sources and photo credits</h2>
            <p className="mt-2 text-xs leading-6 text-zinc-400">
              Each detailed guide links to the official or specialist source used. Photographs identify their creator, Commons file page, and reuse licence.
            </p>
          </aside>
        </section>

        <section className="mt-12 border-t border-white/10 pt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">Explore the wider state</p>
              <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7]">More across {city.regionName}</h2>
              <p className="mt-2 text-xs text-zinc-500">
                These are state-catalogue destinations. They are not all located inside {city.name}.
              </p>
            </div>
            <Link href={`/india/${stateSlug}`} className="hidden items-center gap-2 text-xs text-[#d8bd79] hover:text-[#f0dca9] sm:inline-flex">
              State guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {stateDestinations.length > 0 && (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {stateDestinations.map((destination) => (
                <Link key={destination.id} href={`/places/${destination.id}`} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-[#d8bd79]/40 hover:bg-white/[0.045]">
                  <span className="text-[9px] tracking-[0.15em] text-[#d8bd79] uppercase">{destination.category} · {destination.fameTier}</span>
                  <h3 className="mt-2 font-serif text-xl text-[#f7f2e7] group-hover:text-[#e8d39a]">{destination.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">{destination.summary}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <Link href={`/india/${stateSlug}`} className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 text-xs text-zinc-300 transition hover:border-[#d8bd79]/40 hover:text-[#e8d39a]">
          <ArrowRight className="h-3.5 w-3.5 rotate-180" /> Back to {city.regionName}
        </Link>
      </div>
    </main>
  );
}
