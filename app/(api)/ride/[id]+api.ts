import { ApiError, withUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

// Ride history. Unpaid rides drop off the list after a day.
export const GET = withUser<{ id: string }>(async (_request, userId, { id }) => {
  if (id !== userId) throw new ApiError(403, "You can only see your own rides");

  const rides = await sql`
    SELECT
      rides.ride_id, rides.origin_address, rides.destination_address,
      rides.origin_latitude, rides.origin_longitude,
      rides.destination_latitude, rides.destination_longitude,
      rides.ride_time, rides.fare_price, rides.payment_status, rides.driver_id,
      rides.created_at AT TIME ZONE 'UTC' AS created_at,
      json_build_object(
        'driver_id', drivers.id,
        'first_name', drivers.first_name,
        'last_name', drivers.last_name,
        'profile_image_url', drivers.profile_image_url,
        'car_image_url', drivers.car_image_url,
        'car_seats', drivers.car_seats,
        'rating', drivers.rating
      ) AS driver
    FROM rides
    INNER JOIN drivers ON rides.driver_id = drivers.id
    WHERE rides.user_id = ${userId}
      AND (rides.payment_status = 'paid'
           OR rides.created_at > (now() AT TIME ZONE 'UTC') - interval '1 day')
    ORDER BY rides.created_at DESC
  `;
  return Response.json({ data: rides });
});
