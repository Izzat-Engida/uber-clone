import { withUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

// One conversation per driver the user has a paid ride with.
export const GET = withUser(async (_request, userId) => {
  const chats = await sql`
    SELECT d.id AS driver_id, d.first_name, d.last_name, d.profile_image_url,
           m.body AS last_message, m.created_at AS last_message_at
    FROM drivers d
    LEFT JOIN LATERAL (
      SELECT body, created_at FROM messages
      WHERE user_id = ${userId} AND driver_id = d.id
      ORDER BY id DESC LIMIT 1
    ) m ON true
    WHERE EXISTS (
      SELECT 1 FROM rides r
      WHERE r.driver_id = d.id AND r.user_id = ${userId} AND r.payment_status = 'paid'
    )
    ORDER BY m.created_at DESC NULLS LAST, d.id
  `;
  return Response.json({ data: chats });
});
