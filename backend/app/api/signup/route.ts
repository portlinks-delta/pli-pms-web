export const runtime = "nodejs";

import dotenv from "dotenv";
dotenv.config();

import dbConnect from "@/lib/mongodb";
import User from "@/models/user";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { saveLoginLogs } from "@/lib/saveLoginLogs";
import { getClientIp } from "@/lib/utils";
import role from "@/models/role";
import { verifySignature } from "@/lib/verifySignature";

import {
  ACCESS_TOKEN_COOKIE_MAXAGE,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_COOKIE_MAXAGE,
  REFRESH_TOKEN_EXPIRY,
} from "@/lib/conf/authConfig";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const signature = req.headers.get("x-signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    let ip = getClientIp(req);
    if (ip === "::1" || ip === "127.0.0.1") ip = "local-dev-ip";

    const { email, password, name } = await req.json();
    let roleDoc = await role.findOne({ roleName: "user" });
    if (!roleDoc) {
      // Create default user role if it doesn't exist
      roleDoc = await role.create({
        roleName: "user",
        permissions: [],
        isActive: true,
      });
    }

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "All fields are required!" },
        { status: 400 },
      );
    }

    const payload = { email, password, name };

    if (!verifySignature(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists!" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: roleDoc._id,
      tryCount: 0,
    });

    // -----------------------------
    // Generate OAuth-style tokens
    // -----------------------------

    const accessToken = jwt.sign(
      {
        userId: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: roleDoc.roleName,
      },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );

    const refreshToken = jwt.sign(
      { userId: newUser._id, role: roleDoc.roleName },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );

    // Save refresh token
    newUser.refreshToken = refreshToken;
    newUser.refreshTokenExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_COOKIE_MAXAGE * 1000,
    );

    await newUser.save();

    const cookieStore = await cookies();

    cookieStore.set("frontendAccessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: ACCESS_TOKEN_COOKIE_MAXAGE,
      path: "/",
    });

    cookieStore.set("frontendRefreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: REFRESH_TOKEN_COOKIE_MAXAGE,
      path: "/",
    });

    await saveLoginLogs({
      date: new Date(),
      email: newUser.email,
      ip,
      reason: "SIGN_UP_SUCCESSFUL",
      success: true,
    });

    return NextResponse.json(
      {
        message: "User created successfully!",
        success: true,
        session: {
          userId: newUser._id,
          email: newUser.email,
          name: newUser.name,
          role: roleDoc.roleName,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error("Signup error:", error);

    return NextResponse.json(
      { error: `Error: ${error.message}` },
      { status: 500 },
    );
  }
}
