import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

interface DiscoveryHeaderProps {
  currentLabel?: string;
}

export function DiscoveryHeader({ currentLabel }: DiscoveryHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#070a11]/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-3" aria-label="WalkAbout home">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d8bd79]/35 bg-[#d8bd79]/10 text-[#e8d39a] transition group-hover:bg-[#d8bd79]/20">
            <Compass className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-lg tracking-[0.16em] text-[#f8f2e4] sm:text-xl">
              WALKABOUT
            </span>
            <span className="block truncate text-[9px] tracking-[0.2em] text-[#b7a77d] uppercase">
              Explore India. Your Way.
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {currentLabel && (
            <span className="hidden max-w-44 truncate text-xs text-zinc-400 sm:block">
              {currentLabel}
            </span>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs text-zinc-200 transition hover:border-[#d8bd79]/50 hover:text-[#f1dca3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">India globe</span>
            <span className="sm:hidden">Globe</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
