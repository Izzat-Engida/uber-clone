import { MarkerData } from "@/types/type";

export const MAP_STYLE = `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${process.env.EXPO_PUBLIC_STATIC_MAP}`;

/** The [west, south, east, north] box that contains every point. */
export const getBounds = (
  points: Pick<MarkerData, "latitude" | "longitude">[],
): [number, number, number, number] => {
  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
};
