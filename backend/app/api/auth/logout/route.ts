import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/mongodb";
import User from "@/models/user";

export async function POST() {
  try {
    await dbConnect();

    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("adminRefreshToken")?.value || cookieStore.get("frontendRefreshToken")?.value || cookieStore.get("refreshToken")?.value;

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });

    const cookieNames = ["adminAccessToken", "adminRefreshToken", "frontendAccessToken", "frontendRefreshToken", "accessToken", "refreshToken"];
    cookieNames.forEach(name => {
      response.cookies.set(name, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
    });

    // Invalidate refresh token in database
    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET!,
        ) as { userId: string };

        await User.findByIdAndUpdate(decoded.userId, {
          refreshToken: null,
          refreshTokenExpiresAt: null,
        });

      } catch (error) {
        console.error("Error invalidating refresh token:", error);
      }
    }

    return response;
  } catch (error: any) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: error.message || "Logout failed" },
      { status: 500 },
    );
  }
}
