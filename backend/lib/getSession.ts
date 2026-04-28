import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export interface SessionPayload {
  userId: string;
  email: string;
  role: "superadmin" | "admin" | "user" | "manager" | "employee";
  name: string;
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const headersList = await import("next/headers").then((h) => h.headers());
  
  // 1. Check Authorization Header (Bearer Token)
  const authHeader = (await headersList).get("authorization");
  let accessToken = authHeader?.startsWith("Bearer ") 
    ? authHeader.substring(7) 
    : null;

  // 2. Fallback to Cookie
  if (!accessToken) {
    // Prefer admin cookie, then frontend cookie
    accessToken = cookieStore.get("adminAccessToken")?.value ||
      cookieStore.get("frontendAccessToken")?.value || null;
  }

  if (!accessToken) return null;

  try {
    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET!,
    ) as SessionPayload;

    return decoded;
  } catch (error) {
    return null;
  }
}
