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

    // Verify signature
    const payload = { email, password };
    if (!verifySignature(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Verify reCAPTCHA
    if (!reCAPTCHA_TOKEN) {
      return NextResponse.json(
        { error: "reCAPTCHA token is required" },
        { status: 400 },
      );
    }

    console.log("SECRET KEY USED:", process.env.CAPTCHA_SECRET_KEY ? "Key Found" : "Key is UNDEFINED");

    // Use URLSearchParams to ensure proper encoding
    const verifyRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        secret: process.env.CAPTCHA_SECRET_KEY!,
        response: reCAPTCHA_TOKEN,
      }).toString(),
    });

    const verification = await verifyRes.json();

    const verificationData = verification
    if (!verification.success || verification.score < 0.5) {
      return NextResponse.json(
        { data: verificationData, error: "reCAPTCHA verification failed" },
        { status: 403 },
      );
    }

    // Get client IP
    let ip = getClientIp(req);
    if (ip === "::1" || ip === "127.0.0.1") ip = "local-dev-ip";

    // Check IP-based rate limiting
    let ipRecord = await IP.findOne({ ip });
    if (!ipRecord) {
      ipRecord = new IP({ ip, tryCount: 0, blockedUntil: null });
    }

    if (ipRecord.blockedUntil && ipRecord.blockedUntil > new Date()) {
      return NextResponse.json(
        { error: "Too many attempts from this IP. Please try again later." },
        { status: 429 },
      );
    }

    // Find user
    const user = await User.findOne<IUser>({
      email: email.toLowerCase(),
    }).populate("role", "name");

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    const currentUserRole = await role.findById(user.role);

    if (!user) {
      // Increment IP attempt counter for non-existent users
      ipRecord.tryCount += 1;
      if (ipRecord.tryCount >= IP_MAX_ATTEMPTS) {
        ipRecord.blockedUntil = new Date(Date.now() + IP_BLOCK_TIME);
      }
      await ipRecord.save();

      await saveLoginLogs({
        email,
        ip,
        success: false,
        reason: "USER_NOT_FOUND",
        date: new Date(),
      });

      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Check account-based rate limiting
    if (user.blockedUntil && user.blockedUntil > new Date()) {
      return NextResponse.json(
        { error: "Account temporarily blocked. Please try again later." },
        { status: 403 },
      );
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      // Increment failure counters
      user.tryCount += 1;
      ipRecord.tryCount += 1;

      // Block account if max attempts reached
      if (user.tryCount >= ACCOUNT_MAX_ATTEMPTS) {
        user.blockedUntil = new Date(Date.now() + ACCOUNT_BLOCK_TIME);
      }

      // Block IP if max attempts reached
      if (ipRecord.tryCount >= IP_MAX_ATTEMPTS) {
        ipRecord.blockedUntil = new Date(Date.now() + IP_BLOCK_TIME);
      }

      await Promise.all([user.save(), ipRecord.save()]);

      await saveLoginLogs({
        email: user.email,
        ip,
        success: false,
        reason: "INVALID_PASSWORD",
        date: new Date(),
      });

      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Successful login - Reset counters
    user.tryCount = 0;
    user.blockedUntil = null;
    ipRecord.tryCount = 0;
    ipRecord.blockedUntil = null;

    // Determine cookie names based on role
    // const isAdmin = currentUserRole?.roleName === "admin" || currentUserRole?.roleName === "superadmin";
    // const accessTokenCookieName = isAdmin ? "adminAccessToken" : "frontendAccessToken";
    // const refreshTokenCookieName = isAdmin ? "adminRefreshToken" : "frontendRefreshToken";

    // /api/auth/login/route.ts  (relevant section)

    const isAdmin = currentUserRole?.roleName === "admin" || currentUserRole?.roleName === "superadmin";

    const accessSecret = isAdmin ? process.env.ADMIN_ACCESS_TOKEN_SECRET! : process.env.FRONTEND_ACCESS_TOKEN_SECRET!;
    const refreshSecret = isAdmin ? process.env.ADMIN_REFRESH_TOKEN_SECRET! : process.env.FRONTEND_REFRESH_TOKEN_SECRET!;

    console.log(accessSecret, refreshSecret,)
    const tokenPayload = {
      userId: user._id,
      email: user.email,
      name: user.name,
      role: currentUserRole?.roleName,
      permissions: currentUserRole?.permissions,
    };

    const accessToken = jwt.sign(tokenPayload, accessSecret, { expiresIn: ACCESS_TOKEN_EXPIRY });
    const refreshToken = jwt.sign(tokenPayload, refreshSecret, { expiresIn: REFRESH_TOKEN_EXPIRY });

    // Cookie names stay the same as your current code
    const accessTokenCookieName = isAdmin ? "adminAccessToken" : "frontendAccessToken";
    const refreshTokenCookieName = isAdmin ? "adminRefreshToken" : "frontendRefreshToken";
    // Store ONLY ONE refresh token (replaces previous token)
    user.refreshToken = refreshToken;
    user.refreshTokenExpiresAt = new Date(
      Date.now() + REFRESH_TOKEN_COOKIE_MAXAGE,
    );

    // Save user and IP record
    await Promise.all([user.save(), ipRecord.save()]);
    // Set HTTP-only cookies
    const cookieStore = await cookies();


    cookieStore.set(accessTokenCookieName, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: ACCESS_TOKEN_COOKIE_MAXAGE, // 15 minutes
      path: "/",
    });

    cookieStore.set(refreshTokenCookieName, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: REFRESH_TOKEN_COOKIE_MAXAGE, // 7 days
      path: "/",
    });

    // Log successful login
    await saveLoginLogs({
      email: user.email,
      ip,
      success: true,
      reason: "SUCCESSFUL_LOGIN",
      date: new Date(),
    });

    return NextResponse.json({
      message: "Login successful",
      success: true,
      accessToken, // Return in body for frontend memory storage
      session: {
        userId: user._id,
        email: user.email,
        name: user.name,
        role: currentUserRole?.roleName,
        permissions: currentUserRole?.permissions,
      },
    });
  } catch (e: unknown) {
    console.log("login error: ", e)
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Login error" },
      { status: 500 },
    );
  }
}
