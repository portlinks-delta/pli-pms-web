import { cookies } from "next/headers";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ACCESS_TOKEN_COOKIE_MAXAGE, ACCESS_TOKEN_EXPIRY } from "./conf/authConfig";

export interface SessionPayload {
  userId: string;
  email?: string;
  name?: string;
  role?: string;
}

type DecodedToken = SessionPayload & JwtPayload;

export async function getFrontendSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  let accessToken  = cookieStore.get("frontendAccessToken")?.value;
  const refreshToken = cookieStore.get("frontendRefreshToken")?.value;

  let decoded: DecodedToken | null = null;

  // 1. Try access token with FRONTEND secret
  if (accessToken) {
    try {
      decoded = jwt.verify(accessToken, process.env.FRONTEND_ACCESS_TOKEN_SECRET!) as DecodedToken;
    } catch (err) {
      if (!(err instanceof jwt.TokenExpiredError)) return null;
    }
  }

  // 2. Refresh with FRONTEND refresh secret
  if (!decoded && refreshToken) {
    try {
      const refreshDecoded = jwt.verify(
        refreshToken,
        process.env.FRONTEND_REFRESH_TOKEN_SECRET!
      ) as DecodedToken;

      const newPayload: SessionPayload = {
        userId: refreshDecoded.userId,
        email: refreshDecoded.email,
        name: refreshDecoded.name,
        role: refreshDecoded.role,
      };

      accessToken = jwt.sign(newPayload, process.env.FRONTEND_ACCESS_TOKEN_SECRET!, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
      });

      try {
        cookieStore.set("frontendAccessToken", accessToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: ACCESS_TOKEN_COOKIE_MAXAGE,
        });
      } catch { /* expected in RSC */ }

      decoded = jwt.verify(accessToken, process.env.FRONTEND_ACCESS_TOKEN_SECRET!) as DecodedToken;
    } catch {
      return null;
    }
  }

  if (!decoded) return null;

  return {
    userId: decoded.userId,
    email: decoded.email,
    name: decoded.name,
    role: decoded.role,
  };
}