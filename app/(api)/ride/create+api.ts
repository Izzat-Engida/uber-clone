import { ApiError, readBody, withUser } from "@/lib/server/auth";
import { startPayment } from "@/lib/server/chapa";
import { sql } from "@/lib/server/db";
import { getQuotes, parsePoint } from "@/lib/server/pricing";

// Saves the ride as "pending" and opens a Chapa payment for it. It only becomes
// "paid" in ride/verify, once Chapa confirms the money arrived.
export const POST = withUser(async (request, userId) => {
  const body = await readBody(request);
  const { origin_address, destination_address, driver_id, fare_price, email, name } = body;
  if (!origin_address || !destination_address || !driver_id || !fare_price || !email) {
    throw new ApiError(400, "Missing required fields");
  }
  const origin = parsePoint(body.origin_latitude, body.origin_longitude);
  const destination = parsePoint(body.destination_latitude, body.destination_longitude);

  // The price always comes from here, never from the phone.
  const { drivers } = await getQuotes(origin, destination);
  const driver = drivers.find((d) => d.id === Number(driver_id));
  if (!driver) throw new ApiError(409, "This driver is no longer available");
  if (driver.price !== Number(fare_price).toFixed(2)) {
    throw new ApiError(409, "The price has changed. Go back and choose a driver again.");
  }

  const [ride] = await sql`
    INSERT INTO rides (
      origin_address, destination_address,
      origin_latitude, origin_longitude,
      destination_latitude, destination_longitude,
      ride_time, fare_price, payment_status, driver_id, user_id
    ) VALUES (
      ${String(origin_address).slice(0, 255)}, ${String(destination_address).slice(0, 255)},
      ${origin.latitude}, ${origin.longitude},
      ${destination.latitude}, ${destination.longitude},
      ${driver.time}, ${driver.price}, 'pending', ${driver.id}, ${userId}
    )
    RETURNING ride_id, floor(extract(epoch FROM created_at))::bigint AS created
  `;

  try {
    const [firstName, ...rest] = String(name || "Rider").trim().split(/\s+/);
    const checkout_url = await startPayment({
      amount: driver.price,
      email,
      first_name: firstName,
      last_name: rest.join(" ") || "Rider",
      tx_ref: `ryde-${ride.ride_id}-${ride.created}`,
      return_url: new URL("/payment-return", request.url).toString(),
    });
    return Response.json({ data: { ride_id: ride.ride_id, checkout_url } }, { status: 201 });
  } catch (error) {
    await sql`DELETE FROM rides WHERE ride_id = ${ride.ride_id}`;
    throw error;
  }
});
