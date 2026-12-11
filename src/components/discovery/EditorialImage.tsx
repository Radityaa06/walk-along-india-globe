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
      <div className={`relative isolate overflow-hidden rounded-[1.2rem] border border-[#ded8cb] bg-[#e5ebe1] ${aspectClasses[aspect]}`}>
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
          className="object-cover transition duration-700 ease-out hover:scale-[1.025]"
        />
      </div>
      <figcaption className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] leading-5 text-[#7b8378]">
        <span>Photo:</span>
        <a
          href={photo.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#52645a] underline decoration-[#b7c1b2] underline-offset-2 hover:text-[#bf684d]"
        >
          {photo.creator} · Wikimedia Commons
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={photo.licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-[#b7c1b2] underline-offset-2 hover:text-[#bf684d]"
        >
          {photo.license}
        </a>
        <span>· cropped for layout</span>
      </figcaption>
    </figure>
  );
}
