import { ApiError, readBody, withUser } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

// Called whenever a signed-in user opens the app, so it covers email sign-up,
// Google sign-in and name changes.
export const POST = withUser(async (request, userId) => {
  const { name, email } = await readBody(request);
  if (!name || !email) throw new ApiError(400, "Missing fields");

  const taken = await sql`
    SELECT 1 FROM users WHERE email = ${email} AND clerk_id <> ${userId}
  `;
  if (taken.length) throw new ApiError(409, "This email belongs to another account");

  const [user] = await sql`
    INSERT INTO users (name, email, clerk_id)
    VALUES (${name}, ${email}, ${userId})
    ON CONFLICT (clerk_id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email
    RETURNING *
  `;
  return Response.json({ data: user });
});
