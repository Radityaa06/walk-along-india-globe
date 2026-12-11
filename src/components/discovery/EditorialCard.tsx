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
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition duration-300 hover:-translate-y-1 hover:border-[#d8bd79]/45 hover:bg-white/[0.045]"
    >
      {item.photo ? (
        <div className="p-2 pb-0">
          <EditorialImage photo={item.photo} aspect="card" className="[&_figcaption]:hidden" />
        </div>
      ) : (
        <div className="relative mx-2 mt-2 flex aspect-[5/4] items-center justify-center overflow-hidden rounded-xl border border-[#d8bd79]/15 bg-gradient-to-br from-[#263448] via-[#172333] to-[#111722]">
          <div aria-hidden="true" className="absolute -right-8 -top-10 h-36 w-36 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-20 -left-8 h-48 w-48 rounded-full border border-[#d8bd79]/15" />
          {kind === "food" ? (
            <Utensils className="relative h-9 w-9 text-[#d8bd79]/85" />
          ) : (
            <Landmark className="relative h-9 w-9 text-[#d8bd79]/85" />
          )}
          <span className="absolute bottom-4 text-[9px] tracking-[0.18em] text-zinc-500 uppercase">
            WalkAbout editorial
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 pt-4">
        <span className="text-[9px] font-semibold tracking-[0.16em] text-[#d8bd79] uppercase">
          {item.category}
        </span>
        <h3 className="mt-2 font-serif text-2xl text-[#f7f2e7] transition group-hover:text-[#e8d39a]">
          {item.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-xs leading-6 text-zinc-400">{item.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.1em] text-zinc-200 uppercase">
          {kind === "food" ? "Explore the dish" : "Explore the place"}
          <ArrowUpRight className="h-3.5 w-3.5 text-[#d8bd79] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
