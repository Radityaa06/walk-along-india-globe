import Image from "next/image";
import type { LicensedPhoto } from "@/data/city-editorial";

interface EditorialImageProps {
  photo: LicensedPhoto;
  aspect?: "hero" | "wide" | "card";
  priority?: boolean;
  className?: string;
}

const aspectClasses = {
  hero: "aspect-[16/10] sm:aspect-[16/9]",
  wide: "aspect-[16/9]",
  card: "aspect-[5/4]",
};

export function EditorialImage({
  photo,
  aspect = "wide",
  priority = false,
  className = "",
}: EditorialImageProps) {
  return (
    <figure className={`min-w-0 ${className}`}>
      <div className={`relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#121a25] ${aspectClasses[aspect]}`}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority={priority}
          sizes={
            aspect === "hero"
              ? "(max-width: 768px) 100vw, 1200px"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 640px"
          }
          className="object-cover"
        />
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] leading-5 text-zinc-500">
        <span>Photo:</span>
        <a
          href={photo.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-zinc-300 underline decoration-white/25 underline-offset-2 hover:text-[#e8d39a]"
        >
          {photo.creator} · Wikimedia Commons
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={photo.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-white/20 underline-offset-2 hover:text-[#e8d39a]"
        >
          {photo.license}
        </a>
        <span>· cropped for layout</span>
      </figcaption>
    </figure>
  );
}
