import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, MapPin } from "lucide-react";
import type { AttractionGuide, EditorialSource, FoodGuide } from "@/data/city-editorial";
import { EditorialImage } from "@/components/discovery/EditorialImage";
import { DiscoveryHeader } from "@/components/discovery/DiscoveryHeader";

type EditorialDetailProps =
  | { kind: "attraction"; item: AttractionGuide; paragraphs: string[]; highlights: string[] }
  | { kind: "food"; item: FoodGuide; paragraphs: string[]; highlights?: string[] };

function SourceList({ sources }: { sources: EditorialSource[] }) {
  return (
    <div className="mt-4 space-y-3">
      {sources.map((source) => (
        <a
          key={source.url}
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-start gap-2.5 text-[13px] leading-6 text-[#617066] transition hover:text-[#bf684d]"
        >
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#bf684d]" />
          <span>{source.label}</span>
        </a>
      ))}
    </div>
  );
}

export function EditorialDetail(props: EditorialDetailProps) {
  const { item, kind, paragraphs } = props;
  const isFood = kind === "food";
  const citySlug = item.citySlug;
  const cityHref = `/india/tamil-nadu/${citySlug}`;
  const visitNote = "tryNote" in item ? item.tryNote : item.planningNote;

  return (
    <main className="wa-page min-h-screen">
      <DiscoveryHeader currentLabel={item.title} />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-6 sm:px-8 sm:pt-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#7d8379]">
          <Link href="/" className="transition hover:text-[#bf684d]">India globe</Link>
          <span>/</span>
          <Link href="/india/tamil-nadu" className="transition hover:text-[#bf684d]">Tamil Nadu</Link>
          <span>/</span>
          <Link href={cityHref} className="transition hover:text-[#bf684d]">{item.cityName}</Link>
          <span>/</span>
          <span className="text-[#213b33]">{item.title}</span>
        </nav>

        <section className="wa-hero relative mt-6 overflow-hidden rounded-[2rem] border p-5 sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#315b49]/10" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.88fr)] lg:items-center">
            <div>
              <span className="wa-pill inline-flex items-center rounded-full border px-3 py-1.5 text-[10px] font-bold tracking-[0.17em] uppercase">
                {isFood ? "Taste the region" : "Explore the place"} · {item.cityName}
              </span>
              <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[0.98] text-[#18372e] sm:text-6xl">
                {item.title}
              </h1>
              <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#52645a]">{item.summary}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={cityHref} className="wa-secondary-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to {item.cityName}
                </Link>
                <a href={item.sources[0]?.url ?? cityHref} target="_blank" rel="noreferrer" className="wa-primary-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold">
                  View source <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            {item.photo ? (
              <EditorialImage photo={item.photo} aspect="hero" />
            ) : (
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[1.4rem] border border-[#ded8cb] bg-[linear-gradient(135deg,#e5ebe1,#f6eee2)]">
                <BookOpen className="h-12 w-12 text-[#315b49]/70" strokeWidth={1.3} />
                <span className="absolute bottom-5 text-[9px] font-semibold tracking-[0.18em] text-[#7d8379] uppercase">
                  Editorial artwork pending
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="mt-9 grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="wa-card rounded-[1.4rem] p-6 sm:p-9">
            <p className="wa-kicker text-[10px] font-bold tracking-[0.2em] uppercase">
              {isFood ? "The food story" : "Place story"}
            </p>
            <div className="mt-5 max-w-3xl space-y-5">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="text-[15px] leading-8 text-[#52645a]">{paragraph}</p>
              ))}
            </div>

            {"highlights" in props && props.highlights && props.highlights.length > 0 && (
              <div className="mt-9 border-t border-[#ded8cb] pt-7">
                <h2 className="font-serif text-3xl text-[#213b33]">What stands out</h2>
                <ul className="mt-5 space-y-4">
                  {props.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-[14px] leading-7 text-[#617066]">
                      <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#bf684d]" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <aside className="space-y-4">
            <section className="wa-card rounded-[1.4rem] p-6">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.17em] text-[#315b49] uppercase">
                <MapPin className="h-4 w-4 text-[#bf684d]" />
                {isFood ? "Local discovery" : "Before you visit"}
              </div>
              <h2 className="mt-3 font-serif text-2xl text-[#213b33]">
                {isFood ? "Find it locally" : "Check current information"}
              </h2>
              <p className="mt-3 text-[13px] leading-7 text-[#617066]">{visitNote}</p>
            </section>

            <section className="wa-card rounded-[1.4rem] p-6">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.17em] text-[#315b49] uppercase">
                <BookOpen className="h-4 w-4 text-[#bf684d]" />
                Sources
              </div>
              <SourceList sources={item.sources} />
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
