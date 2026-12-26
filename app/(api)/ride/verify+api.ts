import { ApiError, readBody, withUser } from "@/lib/server/auth";
import { isPaid } from "@/lib/server/chapa";
import { sql } from "@/lib/server/db";

export const POST = withUser(async (request, userId) => {
  const rideId = Number((await readBody(request)).ride_id);
  if (!Number.isInteger(rideId)) throw new ApiError(400, "Missing ride");

  const [ride] = await sql`
    SELECT ride_id, fare_price, payment_status,
           floor(extract(epoch FROM created_at))::bigint AS created
    FROM rides WHERE ride_id = ${rideId} AND user_id = ${userId}
  `;
  if (!ride) throw new ApiError(404, "Ride not found");

  if (
    ride.payment_status !== "paid" &&
    (await isPaid(`ryde-${ride.ride_id}-${ride.created}`, Number(ride.fare_price)))
  ) {
    await sql`UPDATE rides SET payment_status = 'paid' WHERE ride_id = ${rideId}`;
    ride.payment_status = "paid";
  }
  return Response.json({ data: { payment_status: ride.payment_status } });
});
