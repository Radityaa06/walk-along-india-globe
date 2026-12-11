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
    <div className="mt-4 space-y-2">
      {sources.map((source) => (
        <a
          key={source.url}
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-start gap-2 text-xs leading-5 text-zinc-400 transition hover:text-[#e8d39a]"
        >
          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d8bd79]" />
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
    <main className="min-h-screen bg-[#070a11] text-zinc-100">
      <DiscoveryHeader currentLabel={item.title} />

      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
          <Link href="/" className="hover:text-[#e8d39a]">India globe</Link>
          <span>/</span>
          <Link href="/india/tamil-nadu" className="hover:text-[#e8d39a]">Tamil Nadu</Link>
          <span>/</span>
          <Link href={cityHref} className="hover:text-[#e8d39a]">{item.cityName}</Link>
          <span>/</span>
          <span className="text-zinc-300">{item.title}</span>
        </nav>

        <section className="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#26364b] via-[#131e2c] to-[#090d15] p-6 sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.88fr)] lg:items-center">
            <div>
              <span className="inline-flex items-center rounded-full border border-[#d8bd79]/30 bg-[#d8bd79]/10 px-3 py-1.5 text-[10px] tracking-[0.17em] text-[#e8d39a] uppercase">
                {isFood ? "Taste the region" : "Explore the place"} · {item.cityName}
              </span>
              <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[0.98] text-[#faf4e7] sm:text-6xl">
                {item.title}
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-300">{item.summary}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={cityHref} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/10 px-4 py-2.5 text-xs text-zinc-200 transition hover:border-[#d8bd79]/40 hover:text-[#e8d39a]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to {item.cityName}
                </Link>
                <a href={item.sources[0]?.url ?? cityHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#e2c783] px-4 py-2.5 text-xs font-semibold text-[#17140d] transition hover:bg-[#f0dca9]">
                  View source <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            {item.photo ? (
              <EditorialImage photo={item.photo} aspect="hero" />
            ) : (
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl border border-[#d8bd79]/20 bg-gradient-to-br from-[#31425a] to-[#111722]">
                <BookOpen className="h-12 w-12 text-[#d8bd79]/80" />
                <span className="absolute bottom-5 text-[9px] tracking-[0.18em] text-zinc-400 uppercase">
                  Editorial artwork pending
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="mt-9 grid gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#d8bd79] uppercase">
              {isFood ? "The food story" : "Place story"}
            </p>
            <div className="mt-4 space-y-4">
              {paragraphs.map((paragraph, index) => (
                <p key={index} className="text-sm leading-7 text-zinc-300">{paragraph}</p>
              ))}
            </div>

            {"highlights" in props && props.highlights && props.highlights.length > 0 && (
              <div className="mt-8 border-t border-white/10 pt-6">
                <h2 className="font-serif text-2xl text-[#f7f2e7]">What stands out</h2>
                <ul className="mt-4 space-y-3">
                  {props.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3 text-sm leading-6 text-zinc-400">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d8bd79]" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#171f2b] to-[#0d121b] p-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.17em] text-[#d8bd79] uppercase">
                <MapPin className="h-4 w-4" />
                {isFood ? "Local discovery" : "Before you visit"}
              </div>
              <h2 className="mt-3 text-sm font-medium text-zinc-100">
                {isFood ? "Find it locally" : "Check current information"}
              </h2>
              <p className="mt-2 text-xs leading-6 text-zinc-400">
                {visitNote}
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.17em] text-[#d8bd79] uppercase">
                <BookOpen className="h-4 w-4" />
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
