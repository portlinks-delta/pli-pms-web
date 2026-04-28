// app/api/auth/refresh/route.ts

import dbConnect from "@/lib/mongodb";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import user from "@/models/user";
import {
  ACCESS_TOKEN_COOKIE_MAXAGE,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_COOKIE_MAXAGE,
  REFRESH_TOKEN_EXPIRY,
} from "@/lib/conf/authConfig";
import Role from "@/models/role";

export async function POST() {
  await dbConnect();

  const cookieStore = await cookies();
  const adminRefreshToken = cookieStore.get("adminRefreshToken")?.value;
  const frontendRefreshToken = cookieStore.get("frontendRefreshToken")?.value;
  const refreshToken = adminRefreshToken || frontendRefreshToken;

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET!,
    ) as any;

    const founduser = await user.findById(decoded.userId);

    if (!founduser || founduser.refreshToken !== refreshToken) {
      return NextResponse.json(
        { error: "Invalid refresh token" },
        { status: 403 },
      );
    }

    const currentUserRole = await Role.findById(founduser.role);

    const newAccessToken = jwt.sign(
      {
        userId: founduser._id,
        email: founduser.email,
        name: founduser.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );

    const newRefreshToken = jwt.sign(
      { userId: founduser._id },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );

    founduser.refreshToken = newRefreshToken;
    await founduser.save();

    const res = NextResponse.json({
      success: true,
      accessToken: newAccessToken, // Return in body for frontend memory storage
      session: {
        userId: founduser._id,
        email: founduser.email,
        name: founduser.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
    });

    // Determine cookie names based on role
    const isAdmin = currentUserRole?.roleName === "admin" || currentUserRole?.roleName === "superadmin";
    const accessTokenCookieName = isAdmin ? "adminAccessToken" : "frontendAccessToken";
    const refreshTokenCookieName = isAdmin ? "adminRefreshToken" : "frontendRefreshToken";

    res.cookies.set(accessTokenCookieName, newAccessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ACCESS_TOKEN_COOKIE_MAXAGE,
      path: "/",
    });

    res.cookies.set(refreshTokenCookieName, newRefreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: REFRESH_TOKEN_COOKIE_MAXAGE,
      path: "/",
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid refresh token" },
      { status: 403 },
    );
  }
}
