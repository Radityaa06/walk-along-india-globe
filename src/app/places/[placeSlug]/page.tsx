import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Compass, MapPin, Mountain } from "lucide-react";
import { DESTINATIONS, REGION_METADATA } from "@/data/destinations";
import { DiscoveryHeader } from "@/components/discovery/DiscoveryHeader";
import { slugify } from "@/lib/slugs";

export const dynamicParams = false;

type PlacePageProps = {
  params: Promise<{ placeSlug: string }>;
};

function getDestination(placeSlug: string) {
  return DESTINATIONS.find((destination) => destination.id === placeSlug);
}

export function generateStaticParams() {
  return DESTINATIONS.map((destination) => ({
    placeSlug: destination.id,
  }));
}

export async function generateMetadata({ params }: PlacePageProps): Promise<Metadata> {
  const { placeSlug } = await params;
  const destination = getDestination(placeSlug);

  if (!destination) return { title: "Destination not found | WalkAbout" };

  return {
    title: `${destination.name} | WalkAbout`,
    description: destination.summary,
  };
}

export default async function DestinationDetailPage({ params }: PlacePageProps) {
  const { placeSlug } = await params;
  const destination = getDestination(placeSlug);

  if (!destination) notFound();

  const region = REGION_METADATA[destination.regionName];
  const stateSlug = slugify(destination.regionName);
  const nearbyInCatalogue = DESTINATIONS.filter(
    (item) => item.regionName === destination.regionName && item.id !== destination.id
  );

  const mapUrl = `https://www.openstreetmap.org/?mlat=${destination.lat}&mlon=${destination.lon}#map=12/${destination.lat}/${destination.lon}`;

  return (
    <main className="min-h-screen bg-[#070a11] text-zinc-100">
      <DiscoveryHeader currentLabel={destination.name} />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
          <Link href="/" className="hover:text-[#e8d39a]">India globe</Link>
          <span>/</span>
          <Link href={`/india/${stateSlug}`} className="hover:text-[#e8d39a]">{destination.regionName}</Link>
          <span>/</span>
          <span className="text-zinc-300">{destination.name}</span>
        </nav>

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#223247] via-[#121c29] to-[#090d15] px-6 py-10 sm:px-10 sm:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 h-96 w-96 rounded-full border border-white/8 bg-white/[0.025]" />
          <div className="relative max-w-3xl">
            <span className="inline-flex rounded-full border border-[#d8bd79]/30 bg-[#d8bd79]/10 px-3 py-1.5 text-[10px] tracking-[0.18em] text-[#e8d39a] uppercase">
              {destination.category} · {destination.fameTier}
            </span>
            <h1 className="mt-5 font-serif text-5xl leading-[0.98] text-[#faf4e7] sm:text-7xl">
              {destination.name}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
              {destination.summary}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#e2c783] px-5 py-3 text-xs font-semibold text-[#17140d] transition hover:bg-[#f0dca9]">
                View coordinates on OpenStreetMap <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link href={`/india/${stateSlug}`} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/10 px-5 py-3 text-xs text-zinc-200 transition hover:border-[#d8bd79]/40 hover:text-[#e8d39a]">
                <ArrowLeft className="h-3.5 w-3.5" /> Explore {destination.regionName}
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <MapPin className="h-4 w-4 text-[#d8bd79]" />
            <p className="mt-3 text-[10px] tracking-[0.15em] text-zinc-500 uppercase">Region</p>
            <p className="mt-1 text-sm text-zinc-100">{destination.regionName}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <Compass className="h-4 w-4 text-[#d8bd79]" />
            <p className="mt-3 text-[10px] tracking-[0.15em] text-zinc-500 uppercase">Coordinates</p>
            <p className="mt-1 font-mono text-sm text-zinc-100">{destination.lat.toFixed(4)}, {destination.lon.toFixed(4)}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <Mountain className="h-4 w-4 text-[#d8bd79]" />
            <p className="mt-3 text-[10px] tracking-[0.15em] text-zinc-500 uppercase">Elevation in catalogue</p>
            <p className="mt-1 text-sm text-zinc-100">{destination.elevation}</p>
          </div>
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">Why it stands out</p>
            <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7]">{destination.highlight}</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">{destination.summary}</p>
          </article>

          <aside className="rounded-2xl border border-[#d8bd79]/20 bg-[#d8bd79]/[0.045] p-6">
            <h2 className="text-sm font-medium text-zinc-100">Information status</h2>
            <p className="mt-2 text-xs leading-6 text-zinc-400">
              This detail page uses the current curated WalkAbout destination catalogue.
              Current opening hours, entry fees, business contacts, reviews, and availability
              have not yet been verified or connected.
            </p>
            <p className="mt-3 text-[11px] leading-5 text-zinc-500">
              {region?.bestSeason ? `Suggested regional season: ${region.bestSeason}. ` : ""}
              Check official local information before travelling.
            </p>
          </aside>
        </section>

        {nearbyInCatalogue.length > 0 && (
          <section className="mt-10">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">More in this region</p>
            <h2 className="mt-2 font-serif text-3xl text-[#f7f2e7]">Continue exploring {destination.regionName}</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {nearbyInCatalogue.map((item) => (
                <Link key={item.id} href={`/places/${item.id}`} className="group rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-[#d8bd79]/40">
                  <span className="text-[9px] tracking-[0.15em] text-[#d8bd79] uppercase">{item.category} · {item.fameTier}</span>
                  <h3 className="mt-2 font-serif text-xl text-[#f7f2e7] group-hover:text-[#e8d39a]">{item.name}</h3>
                  <p className="mt-2 text-xs leading-5 text-zinc-400">{item.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
