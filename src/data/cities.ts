export interface CityHighlight {
  title: string;
  description: string;
}

export interface CityGuide {
  slug: string;
  name: string;
  regionName: string;
  descriptor: string;
  summary: string;
  focusAreas: string[];
  highlights: CityHighlight[];
  foodHighlights: string[];
}

/**
 * First editorial city-guide pilot.
 *
 * These starter records use the city examples and subject areas in the
 * WalkAbout product brief. They intentionally do not invent live hours,
 * ticket prices, business listings, review counts, or availability.
 */
export const CITY_GUIDES: CityGuide[] = [
  {
    slug: "thanjavur",
    name: "Thanjavur",
    regionName: "Tamil Nadu",
    descriptor: "Chola heritage and living culture",
    summary:
      "Begin with Brihadeeswarar Temple, then use Thanjavur as a gateway to discover the region's wider heritage and local experiences.",
    focusAreas: ["Heritage", "Architecture", "Local experiences"],
    highlights: [
      {
        title: "Brihadeeswarar Temple",
        description:
          "The landmark highlighted in the WalkAbout brief and the starting point for a Thanjavur heritage visit.",
      },
      {
        title: "Local heritage",
        description:
          "Explore the city's cultural identity and add locally curated experiences as verified information becomes available.",
      },
    ],
    foodHighlights: [],
  },
  {
    slug: "madurai",
    name: "Madurai",
    regionName: "Tamil Nadu",
    descriptor: "Temple heritage and iconic local food",
    summary:
      "Discover Madurai through Meenakshi Amman Temple, its historic city character, and the local food experiences that make the city distinctive.",
    focusAreas: ["Spiritual", "Heritage", "Food"],
    highlights: [
      {
        title: "Meenakshi Amman Temple",
        description:
          "The signature Madurai attraction identified in the WalkAbout product brief.",
      },
      {
        title: "Historic city experiences",
        description:
          "Build a city visit around heritage discovery and locally curated experiences.",
      },
    ],
    foodHighlights: ["Jigarthanda", "Kari Dosa", "Bun Parotta"],
  },
  {
    slug: "tirunelveli",
    name: "Tirunelveli",
    regionName: "Tamil Nadu",
    descriptor: "Regional food traditions and local discovery",
    summary:
      "Start with Tirunelveli Halwa and explore the city's wider food culture and regional experiences.",
    focusAreas: ["Food", "Culture", "Local experiences"],
    highlights: [
      {
        title: "Tirunelveli Halwa",
        description:
          "The signature local food highlight specifically called out in the WalkAbout brief.",
      },
      {
        title: "Regional discovery",
        description:
          "A starting point for adding verified local attractions, neighbourhoods, and experiences.",
      },
    ],
    foodHighlights: ["Tirunelveli Halwa"],
  },
  {
    slug: "ooty",
    name: "Ooty",
    regionName: "Tamil Nadu",
    descriptor: "Hill-station landscapes and gardens",
    summary:
      "Explore Ooty through its hill-station setting, viewpoints, gardens, and local specialities.",
    focusAreas: ["Mountains", "Nature", "Gardens", "Local specialities"],
    highlights: [
      {
        title: "Hill-station landscapes",
        description:
          "Discover the surrounding highland scenery and viewpoints highlighted in the WalkAbout brief.",
      },
      {
        title: "Gardens and local specialities",
        description:
          "Explore garden visits and local specialities as part of an Ooty city guide.",
      },
    ],
    foodHighlights: ["Local hill-station specialities"],
  },
];

export function getCitiesForRegion(regionName: string): CityGuide[] {
  return CITY_GUIDES.filter((city) => city.regionName === regionName);
}
