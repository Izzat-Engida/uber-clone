import { readBody, withUser } from "@/lib/server/auth";
import { getQuotes, parsePoint } from "@/lib/server/pricing";

export const POST = withUser(async (request) => {
  const body = await readBody(request);
  const quotes = await getQuotes(
    parsePoint(body.origin_latitude, body.origin_longitude),
    parsePoint(body.destination_latitude, body.destination_longitude),
  );
  return Response.json({ data: quotes });
});
