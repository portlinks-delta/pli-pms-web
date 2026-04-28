import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/mongodb";
import User from "@/models/user";
import {
  ACCESS_TOKEN_COOKIE_MAXAGE,
  ACCESS_TOKEN_EXPIRY,
} from "@/lib/conf/authConfig";

export async function GET() {
  await dbConnect();

  const cookieStore = await cookies();
  const adminAccessToken = cookieStore.get("adminAccessToken")?.value;
  const frontendAccessToken = cookieStore.get("frontendAccessToken")?.value;
  const adminRefreshToken = cookieStore.get("adminRefreshToken")?.value;
  const frontendRefreshToken = cookieStore.get("frontendRefreshToken")?.value;

  const accessToken = adminAccessToken || frontendAccessToken;
  const refreshToken = adminRefreshToken || frontendRefreshToken;

  const isAdminToken = !!adminAccessToken || (!!adminRefreshToken && !frontendAccessToken);

  try {
    if (!accessToken) throw new Error("No access token");

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET!,
    ) as any;

    const user = await User.findById(decoded.userId).select(
      "_id email name role",
    );

    if (!user) throw new Error("User not found");

    const response = NextResponse.json({
      authenticated: true,
      session: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    return response;
  } catch {
    // Try refresh token
    if (!refreshToken) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    try {
      const decoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET!,
      ) as any;

      const user = await User.findById(decoded.userId).select(
        "_id email name role refreshToken",
      );

      if (!user || user.refreshToken !== refreshToken) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
      }

      // Generate new access token
      const newAccessToken = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.ACCESS_TOKEN_SECRET!,
        { expiresIn: ACCESS_TOKEN_EXPIRY }, // 15 minutes
      );

      const response = NextResponse.json({
        authenticated: true,
        session: {
          userId: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });

      const cookieName = isAdminToken ? "adminAccessToken" : "frontendAccessToken";

      response.cookies.set(cookieName, newAccessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: ACCESS_TOKEN_COOKIE_MAXAGE,
        path: "/",
      });

      return response;
    } catch (err: any) {
      console.error(err);
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }
  }
}
