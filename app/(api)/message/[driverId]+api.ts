import { ApiError, readBody, withUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

type Params = { driverId: string };

const requireRide = async (userId: string, driverId: string) => {
  const id = Number(driverId);
  if (!Number.isInteger(id)) throw new ApiError(400, "Invalid driver");
  const rides = await sql`
    SELECT 1 FROM rides
    WHERE user_id = ${userId} AND driver_id = ${id} AND payment_status = 'paid' LIMIT 1
  `;
  if (!rides.length) throw new ApiError(403, "Book a ride with this driver first");
  return id;
};

export const GET = withUser<Params>(async (_request, userId, params) => {
  const driverId = await requireRide(userId, params.driverId);
  const messages = await sql`
    SELECT id, sender, body, created_at FROM messages
    WHERE user_id = ${userId} AND driver_id = ${driverId}
    ORDER BY id DESC LIMIT 200
  `;
  return Response.json({ data: messages });
});

export const POST = withUser<Params>(async (request, userId, params) => {
  const driverId = await requireRide(userId, params.driverId);
  const text = String((await readBody(request)).body ?? "").trim();
  if (!text || text.length > 1000) {
    throw new ApiError(400, "Messages must be between 1 and 1000 characters");
  }
  const [message] = await sql`
    INSERT INTO messages (user_id, driver_id, sender, body)
    VALUES (${userId}, ${driverId}, 'user', ${text})
    RETURNING id, sender, body, created_at
  `;
  return Response.json({ data: message }, { status: 201 });
});
