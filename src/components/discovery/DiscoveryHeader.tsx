import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";

interface DiscoveryHeaderProps {
  currentLabel?: string;
}

export function DiscoveryHeader({ currentLabel }: DiscoveryHeaderProps) {
  return (
    <header className="wa-site-header sticky top-0 z-30 border-b">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-3" aria-label="WalkAbout home">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#244b3b] text-[#fffdf8] shadow-[0_8px_20px_rgba(31,66,54,0.18)] transition group-hover:-rotate-3">
            <Compass className="h-5 w-5" strokeWidth={1.7} />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#fffdf8] bg-[#bf684d]" />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-[23px] leading-none tracking-[0.025em] text-[#213b33]">
              WalkAbout
            </span>
            <span className="mt-1 block text-[9px] font-semibold tracking-[0.2em] text-[#788176] uppercase">
              An atlas for the curious
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {currentLabel && (
            <span className="hidden max-w-52 truncate rounded-full border border-[#ded8cb] bg-[#f9f6ef] px-3 py-1.5 text-[11px] font-medium text-[#617066] md:block">
              {currentLabel}
            </span>
          )}
          <Link
            href="/"
            className="wa-secondary-button inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Explore the globe</span>
            <span className="sm:hidden">Globe</span>
            <ArrowUpRight className="hidden h-3 w-3 sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
