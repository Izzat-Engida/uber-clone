import { createRemoteJWKSet, jwtVerify } from "jose";

// The Clerk publishable key contains the Clerk domain, which serves the public
// keys needed to check session tokens. No Clerk secret key is required.
const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
const domain = atob(publishableKey.split("_")[2]).replace(/\$$/, "");
const issuer = `https://${domain}`;
const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const getUserId = async (request: Request): Promise<string> => {
  const token = request.headers.get("authorization")?.replace(/^Bearer /i, "");
  if (!token) throw new ApiError(401, "Please sign in");

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer,
      algorithms: ["RS256"],
      clockTolerance: 10,
    });
    if (!payload.sub) throw new Error("Token has no subject");
    return payload.sub;
  } catch (error) {
    console.error("Token check failed:", (error as Error).message);
    throw new ApiError(401, "Please sign in again");
  }
};

/** Wraps an API handler: requires a signed-in user and turns errors into JSON. */
export const withUser =
  <P = Record<string, string>>(
    handler: (request: Request, userId: string, params: P) => Promise<Response>,
  ) =>
  async (request: Request, params: P): Promise<Response> => {
    try {
      return await handler(request, await getUserId(request), params);
    } catch (error) {
      if (error instanceof ApiError) {
        return Response.json({ error: error.message }, { status: error.status });
      }
      console.error("API error:", error);
      return Response.json({ error: "Something went wrong" }, { status: 500 });
    }
  };

export const readBody = async (request: Request): Promise<Record<string, any>> => {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new ApiError(400, "Invalid request");
  return body;
};
