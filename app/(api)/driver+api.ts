import { withUser } from "@/lib/server/auth";
import { getNearbyDrivers, parsePoint } from "@/lib/server/pricing";

export const GET = withUser(async (request) => {
  const query = new URL(request.url).searchParams;
  const near = parsePoint(query.get("latitude"), query.get("longitude"));
  return Response.json({ data: await getNearbyDrivers(near) });
});
