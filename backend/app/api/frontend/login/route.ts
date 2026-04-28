export const runtime = "nodejs";

import dotenv from "dotenv";
dotenv.config();

import dbConnect from "@/lib/mongodb";
import User, { IUser } from "@/models/user";
import IP from "@/models/ip";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { getClientIp } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { validateForm } from "@/lib/validation/validate";
import { loginSchema } from "@/lib/validation/auth.schema";
import { saveLoginLogs } from "@/lib/saveLoginLogs";
import { verifySignature } from "@/lib/verifySignature";
import {
  ACCESS_TOKEN_COOKIE_MAXAGE,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_COOKIE_MAXAGE,
  REFRESH_TOKEN_EXPIRY,
} from "@/lib/conf/authConfig";
import role from "@/models/role";

const IP_MAX_ATTEMPTS = 3;
const IP_BLOCK_TIME = 30 * 1000;

const ACCOUNT_MAX_ATTEMPTS = 5;
const ACCOUNT_BLOCK_TIME = 30 * 1000;

export async function POST(req: Request) {
  try {
    await dbConnect();

    // Verify signature
    const signature = req.headers.get("x-signature");
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    // Parse request body
    let body;
    try {
      body = await req.json();
    } catch (e: unknown) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Invalid JSON" },
        { status: 400 },
      );
    }

    // Validate form data
    const { success, errors } = validateForm(loginSchema, body);
    const { email, password, token: reCAPTCHA_TOKEN } = body;

    if (!success) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    // Verify signature payload
    const payload = { email, password };
    if (!verifySignature(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Verify reCAPTCHA
    if (!reCAPTCHA_TOKEN) {
      return NextResponse.json({ error: "reCAPTCHA token is required" }, { status: 400 });
    }

    const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: process.env.CAPTCHA_SECRET_KEY!,
        response: reCAPTCHA_TOKEN,
      }).toString(),
    });
    const verification = await verifyRes.json();
    if (!verification.success || verification.score < 0.5) {
      return NextResponse.json({ data: verification, error: "reCAPTCHA verification failed" }, { status: 403 });
    }

    // Get client IP
    let ip = getClientIp(req);
    if (ip === "::1" || ip === "127.0.0.1") ip = "local-dev-ip";

    // IP rate limiting
    let ipRecord = await IP.findOne({ ip });
    if (!ipRecord) {
      ipRecord = new IP({ ip, tryCount: 0, blockedUntil: null });
    }
    if (ipRecord.blockedUntil && ipRecord.blockedUntil > new Date()) {
      return NextResponse.json({ error: "Too many attempts from this IP. Please try again later." }, { status: 429 });
    }

    // Find user
    const user = await User.findOne<IUser>({ email: email.toLowerCase() }).populate("role", "name");
    if (!user) {
      // Increment IP attempt counter for non-existent users
      ipRecord.tryCount += 1;
      if (ipRecord.tryCount >= IP_MAX_ATTEMPTS) {
        ipRecord.blockedUntil = new Date(Date.now() + IP_BLOCK_TIME);
      }
      await ipRecord.save();
      await saveLoginLogs({ email, ip, success: false, reason: "USER_NOT_FOUND", date: new Date() });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    const currentUserRole = await role.findById(user.role);

    // Account rate limiting
    if (user.blockedUntil && user.blockedUntil > new Date()) {
      return NextResponse.json({ error: "Account temporarily blocked. Please try again later." }, { status: 403 });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.tryCount += 1;
      ipRecord.tryCount += 1;
      if (user.tryCount >= ACCOUNT_MAX_ATTEMPTS) {
        user.blockedUntil = new Date(Date.now() + ACCOUNT_BLOCK_TIME);
      }
      if (ipRecord.tryCount >= IP_MAX_ATTEMPTS) {
        ipRecord.blockedUntil = new Date(Date.now() + IP_BLOCK_TIME);
      }
      await Promise.all([user.save(), ipRecord.save()]);
      await saveLoginLogs({ email: user.email, ip, success: false, reason: "INVALID_PASSWORD", date: new Date() });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Successful login - Reset counters
    user.tryCount = 0;
    user.blockedUntil = null;
    ipRecord.tryCount = 0;
    ipRecord.blockedUntil = null;

    // Generate tokens
    const accessToken = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );
    const refreshToken = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );

    // Store refresh token
    user.refreshToken = refreshToken;
    user.refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_COOKIE_MAXAGE);
    await Promise.all([user.save(), ipRecord.save()]);

    // Set HttpOnly cookies with distinct names for frontend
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

    await saveLoginLogs({ email: user.email, ip, success: true, reason: "SUCCESSFUL_LOGIN", date: new Date() });

    return NextResponse.json({
      message: "Login successful",
      success: true,
      accessToken,
      session: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
    });
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Login error" }, { status: 500 });
  }
}
