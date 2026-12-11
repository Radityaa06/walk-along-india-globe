import Link from "next/link";
import { ArrowUpRight, Utensils, Landmark } from "lucide-react";
import type { AttractionGuide, FoodGuide } from "@/data/city-editorial";
import { EditorialImage } from "@/components/discovery/EditorialImage";

type EditorialCardProps =
  | { kind: "attraction"; item: AttractionGuide }
  | { kind: "food"; item: FoodGuide };

export function EditorialCard({ kind, item }: EditorialCardProps) {
  const href = kind === "attraction" ? `/experiences/${item.slug}` : `/food/${item.slug}`;

  return (
    <Link
      href={href}
      className="wa-card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1"
    >
      {item.photo ? (
        <div className="p-2 pb-0">
          <EditorialImage photo={item.photo} aspect="card" className="[&_figcaption]:hidden" />
        </div>
      ) : (
        <div className="relative mx-2 mt-2 flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[1.1rem] border border-[#ded8cb] bg-[linear-gradient(135deg,#e5ebe1,#f6eee2)]">
          <div aria-hidden="true" className="absolute -right-8 -top-10 h-36 w-36 rounded-full border border-[#315b49]/10" />
          <div aria-hidden="true" className="absolute -bottom-20 -left-8 h-48 w-48 rounded-full border border-[#bf684d]/15" />
          {kind === "food" ? (
            <Utensils className="relative h-9 w-9 text-[#bf684d]" strokeWidth={1.4} />
          ) : (
            <Landmark className="relative h-9 w-9 text-[#315b49]" strokeWidth={1.4} />
          )}
          <span className="absolute bottom-4 text-[9px] font-semibold tracking-[0.18em] text-[#788176] uppercase">
            WalkAbout field notes
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 pt-4 sm:p-6">
        <span className="wa-kicker text-[9px] font-bold tracking-[0.16em] uppercase">
          {item.category}
        </span>
        <h3 className="mt-2 font-serif text-[25px] leading-tight text-[#213b33] transition group-hover:text-[#bf684d]">
          {item.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-[#6e766d]">{item.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.1em] text-[#315b49] uppercase">
          {kind === "food" ? "Explore the dish" : "Explore the place"}
          <ArrowUpRight className="h-3.5 w-3.5 text-[#bf684d] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
