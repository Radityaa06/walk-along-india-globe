export type RegionType = "State" | "Union Territory";

export type DestinationCategory =
  | "Heritage"
  | "Mountains"
  | "Coast"
  | "Spiritual"
  | "Wildlife"
  | "Culture";

export interface IndiaRegionProperties {
  name: string;
  code: string;
  type: RegionType;
  centroid: [number, number]; // [lon, lat]
}

export interface IndiaGeoFeature {
  type: "Feature";
  properties: IndiaRegionProperties;
  geometry:
    | {
        type: "Polygon";
        coordinates: number[][][];
      }
    | {
        type: "MultiPolygon";
        coordinates: number[][][][];
      };
}

export interface IndiaGeoCollection {
  type: "FeatureCollection";
  features: IndiaGeoFeature[];
}

export type FameTier = "Famous" | "Becoming Famous";

export interface Destination {
  id: string;
  name: string;
  regionName: string;
  category: DestinationCategory;
  fameTier: FameTier;
  lat: number;
  lon: number;
  elevation: string;
  summary: string;
  highlight: string;
}

export interface RegionMeta {
  name: string;
  type: RegionType;
  capital: string;
  tagline: string;
  bestSeason: string;
  centroid: [number, number]; // [lon, lat]
}
