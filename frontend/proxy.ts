import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { SessionPayload } from "./lib/getFrontendSession";
import { JWT_AUDIENCE, JWT_ISSUER, JWT_PUBLIC_KEY } from "./lib/jwtKeys";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("frontendAccessToken")?.value;

  let session: SessionPayload | null = null;

  if (token) {
    try {
      const publicKey = await crypto.subtle.importKey(
        "spki",
        Buffer.from(
          JWT_PUBLIC_KEY!
            ?.replace("-----BEGIN PUBLIC KEY-----", "")
            ?.replace("-----END PUBLIC KEY-----", "")
            .replace(/\s/g, ""),
          "base64",
        ),
        {
          name: "RSASSA-PKCS1-v1_5",
          hash: "SHA-256",
        },
        true,
        ["verify"],
      );

      const { payload } = await jwtVerify(token, publicKey, {
        algorithms: ["RS256"],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      });

      session = payload as unknown as SessionPayload;
    } catch (error) {
      session = null;
    }
  }

  // if (isDashboardRoute) {
  //   if (session?.role !== "admin") {
  //     console.log("No session, redirecting to admin-login");
  //     return NextResponse.redirect(new URL("/admin-login", request.url));
  //   }

  //   if (session.role !== "admin") {
  //     console.log("Not admin, access denied");
  //     return NextResponse.redirect(new URL("/admin-login", request.url));
  //   }

  //   console.log("Admin verified, allowing dashboard access");
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login"],
};
