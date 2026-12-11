import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ATTRACTION_GUIDES } from "@/data/city-editorial";
import { EditorialDetail } from "@/components/discovery/EditorialDetail";

type ExperiencePageProps = {
  params: Promise<{ experienceSlug: string }>;
};

export function generateStaticParams() {
  return ATTRACTION_GUIDES.map((item) => ({ experienceSlug: item.slug }));
}

export async function generateMetadata({ params }: ExperiencePageProps): Promise<Metadata> {
  const { experienceSlug } = await params;
  const item = ATTRACTION_GUIDES.find((entry) => entry.slug === experienceSlug);

  if (!item) return { title: "Experience not found | WalkAbout" };

  return {
    title: `${item.title} · ${item.cityName} | WalkAbout`,
    description: item.summary,
  };
}

export default async function ExperiencePage({ params }: ExperiencePageProps) {
  const { experienceSlug } = await params;
  const item = ATTRACTION_GUIDES.find((entry) => entry.slug === experienceSlug);

  if (!item) notFound();

  return (
    <EditorialDetail
      kind="attraction"
      item={item}
      paragraphs={item.overview}
      highlights={item.highlights}
    />
  );
}
