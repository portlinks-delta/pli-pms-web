import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { SessionPayload } from "@/lib/getSession";
import { JWT_AUDIENCE, JWT_ISSUER, JWT_PUBLIC_KEY } from "@/lib/jwtKeys";

export async function GET() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ authenticated: false });
  }

  try {
    const session = jwt.verify(sessionToken, JWT_PUBLIC_KEY!, {
      algorithms: ["RS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as SessionPayload;

    return NextResponse.json({
      authenticated: true,
      session,
    });
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, error: "Invalid or expired session: " + err },
      { status: 401 },
    );
  }
}

export async function POST() {
  const response = NextResponse.json({
    message: "Logged out successfully",
    success: true,
  });
  response.cookies.set("session", "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });

  return response;
}
