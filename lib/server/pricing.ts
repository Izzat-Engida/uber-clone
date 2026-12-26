import { ApiError } from "./auth";
import { sql } from "./db";

const GEOAPIFY = "https://api.geoapify.com/v1";
const FARE_PER_MINUTE = 0.5; // ETB
const MINIMUM_FARE = 1; // ETB, the smallest amount we send to Chapa

export type Point = { latitude: number; longitude: number };

export const parsePoint = (latitude: unknown, longitude: unknown): Point => {
  const point = { latitude: Number(latitude), longitude: Number(longitude) };
  if (
    latitude == null ||
    longitude == null ||
    !(Math.abs(point.latitude) <= 90) ||
    !(Math.abs(point.longitude) <= 180)
  ) {
    throw new ApiError(400, "Missing or invalid location");
  }
  return point;
};

// Drivers don't report a live position yet, so each one is placed at a fixed
// spot near the rider. It must not be random: the price shown when choosing a
// driver is calculated again when booking and has to come out the same.
const placeDriver = (id: number, near: Point): Point => {
  const angle = id * 2.4;
  const distance = 0.002 + (id % 4) * 0.001;
  return {
    latitude: near.latitude + Math.sin(angle) * distance,
    longitude: near.longitude + Math.cos(angle) * distance,
  };
};

export const getNearbyDrivers = async (near: Point) => {
  const drivers = await sql`SELECT * FROM drivers ORDER BY id`;
  return drivers.map((driver) => ({
    ...driver,
    id: driver.id as number,
    title: `${driver.first_name} ${driver.last_name}`,
    ...placeDriver(driver.id, near),
  }));
};

const geoapify = async (path: string, init?: RequestInit) => {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(
    `${GEOAPIFY}${path}${separator}apiKey=${process.env.EXPO_PUBLIC_STATIC_MAP}`,
    init,
  );
  if (!response.ok) {
    console.error("Geoapify error:", response.status, await response.text());
    throw new ApiError(502, "Could not find a driving route for this trip");
  }
  return response.json();
};

/** Time and price for every driver who can reach the rider, plus the route line. */
export const getQuotes = async (origin: Point, destination: Point) => {
  const drivers = await getNearbyDrivers(origin);
  if (!drivers.length) return { drivers: [], route: [] };

  const [trip, pickups] = await Promise.all([
    geoapify(
      `/routing?waypoints=${origin.latitude},${origin.longitude}|${destination.latitude},${destination.longitude}&mode=drive`,
    ),
    geoapify("/routematrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "drive",
        sources: drivers.map((d) => ({ location: [d.longitude, d.latitude] })),
        targets: [{ location: [origin.longitude, origin.latitude] }],
      }),
    }),
  ]);

  const feature = trip.features?.[0];
  if (!feature) throw new ApiError(422, "Could not find a driving route for this trip");

  const quotes = drivers.flatMap((driver, index) => {
    const pickupSeconds = pickups.sources_to_targets?.[index]?.[0]?.time;
    if (typeof pickupSeconds !== "number") return [];
    const minutes = (pickupSeconds + feature.properties.time) / 60;
    return [
      {
        ...driver,
        time: Math.max(1, Math.round(minutes)),
        price: Math.max(MINIMUM_FARE, minutes * FARE_PER_MINUTE).toFixed(2),
      },
    ];
  });

  return {
    drivers: quotes,
    route: feature.geometry.coordinates.flat() as [number, number][],
  };
};
