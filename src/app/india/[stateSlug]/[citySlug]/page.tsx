import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Utensils, Landmark, Compass, MapPin } from "lucide-react";
import { CITY_GUIDES } from "@/data/cities";
import { REGION_METADATA, DESTINATIONS } from "@/data/destinations";
import { DiscoveryHeader } from "@/components/discovery/DiscoveryHeader";
import { slugify } from "@/lib/slugs";

export const dynamicParams = false;

type CityPageProps = {
  params: Promise<{ stateSlug: string; citySlug: string }>;
};

function getCity(stateSlug: string, citySlug: string) {
  return CITY_GUIDES.find(
    (city) =>
      city.slug === citySlug &&
      slugify(city.regionName) === stateSlug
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
    description: `${city.summary} Explore the WalkAbout city guide.`,
  };
}

export default async function CityGuidePage({ params }: CityPageProps) {
  const { stateSlug, citySlug } = await params;
  const city = getCity(stateSlug, citySlug);

  if (!city) notFound();

  const region = REGION_METADATA[city.regionName];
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

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#25354a] via-[#121d2a] to-[#090d15] px-6 py-10 sm:px-10 sm:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10 bg-white/[0.025]" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[-8rem] right-1/3 h-72 w-72 rounded-full border border-[#d8bd79]/15" />
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d8bd79]/30 bg-[#d8bd79]/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#e8d39a] uppercase">
              <Compass className="h-3 w-3" />
              City guide · {city.regionName}
            </span>
            <h1 className="mt-5 font-serif text-5xl leading-[0.98] text-[#faf4e7] sm:text-7xl">
              {city.name}
            </h1>
            <p className="mt-3 text-sm tracking-[0.08em] text-[#e0c98f]">{city.descriptor}</p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
              {city.summary}
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {city.focusAreas.map((area) => (
                <span key={area} className="rounded-full border border-white/12 bg-black/15 px-3 py-1.5 text-[11px] text-zinc-300">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.7fr)]">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">
              <Landmark className="h-4 w-4" />
              Start exploring
            </div>
            <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7]">Signature highlights</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {city.highlights.map((highlight, index) => (
                <article key={highlight.title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                  <span className="text-[10px] tracking-[0.16em] text-[#d8bd79] uppercase">
                    Highlight 0{index + 1}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl text-[#f7f2e7]">{highlight.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-zinc-400">{highlight.description}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#171d27] to-[#0d121b] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">
              <Utensils className="h-4 w-4" />
              Local food discovery
            </div>
            <h2 className="mt-2 font-serif text-2xl text-[#f7f2e7]">Taste the region</h2>
            {city.foodHighlights.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {city.foodHighlights.map((food) => (
                  <li key={food} className="flex items-start gap-3 text-sm text-zinc-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d8bd79]" />
                    {food}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs leading-6 text-zinc-400">
                Local food highlights for this city are still being researched and curated.
              </p>
            )}
            <p className="mt-6 border-t border-white/10 pt-4 text-[11px] leading-5 text-zinc-500">
              Specific food venues, current prices, opening hours, and availability will appear
              only when verified information is available.
            </p>
          </aside>
        </section>

        <section className="mt-11">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">Continue discovering</p>
              <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7]">More across {city.regionName}</h2>
              <p className="mt-2 text-xs text-zinc-500">
                These are featured places from the wider state catalogue, not a claim that they are all within {city.name}.
              </p>
            </div>
            <Link href={`/india/${stateSlug}`} className="hidden items-center gap-2 text-xs text-[#d8bd79] hover:text-[#f0dca9] sm:inline-flex">
              State guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stateDestinations.length > 0 ? (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {stateDestinations.map((destination) => (
                <Link key={destination.id} href={`/places/${destination.id}`} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-[#d8bd79]/40 hover:bg-white/[0.045]">
                  <span className="text-[9px] tracking-[0.15em] text-[#d8bd79] uppercase">{destination.category} · {destination.fameTier}</span>
                  <h3 className="mt-2 font-serif text-xl text-[#f7f2e7] group-hover:text-[#e8d39a]">{destination.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">{destination.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[10px] text-[#d8bd79]">Open destination <ArrowRight className="h-3 w-3" /></span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-2xl border border-dashed border-white/12 p-5 text-sm text-zinc-400">
              More destination records for this region are being curated.
            </p>
          )}
        </section>

        <section className="mt-10 rounded-2xl border border-[#d8bd79]/20 bg-[#d8bd79]/[0.045] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d8bd79]" />
            <div>
              <h2 className="text-sm font-medium text-zinc-100">About this starter guide</h2>
              <p className="mt-1 text-xs leading-6 text-zinc-400">
                This first city guide is built from WalkAbout&apos;s initial product brief. Detailed
                visitor information, exact local business listings, entry fees, opening times,
                routes, and live availability have not yet been connected or verified.
              </p>
              <p className="mt-2 text-[11px] text-zinc-500">
                {region?.capital ? `State capital: ${region.capital}. ` : ""}
                City content will be expanded through the WalkAbout editorial and verification workflow.
              </p>
            </div>
          </div>
        </section>

        <Link href={`/india/${stateSlug}`} className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 text-xs text-zinc-300 transition hover:border-[#d8bd79]/40 hover:text-[#e8d39a]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {city.regionName}
        </Link>
      </div>
    </main>
  );
}
