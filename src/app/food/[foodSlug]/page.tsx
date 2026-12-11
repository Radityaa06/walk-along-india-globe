import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FOOD_GUIDES } from "@/data/city-editorial";
import { EditorialDetail } from "@/components/discovery/EditorialDetail";

type FoodPageProps = {
  params: Promise<{ foodSlug: string }>;
};

export function generateStaticParams() {
  return FOOD_GUIDES.map((item) => ({ foodSlug: item.slug }));
}

export async function generateMetadata({ params }: FoodPageProps): Promise<Metadata> {
  const { foodSlug } = await params;
  const item = FOOD_GUIDES.find((entry) => entry.slug === foodSlug);

  if (!item) return { title: "Food experience not found | WalkAbout" };

  return {
    title: `${item.title} · ${item.cityName} | WalkAbout`,
    description: item.summary,
  };
}

export default async function FoodPage({ params }: FoodPageProps) {
  const { foodSlug } = await params;
  const item = FOOD_GUIDES.find((entry) => entry.slug === foodSlug);

  if (!item) notFound();

  return (
    <EditorialDetail
      kind="food"
      item={item}
      paragraphs={item.story}
    />
  );
}
