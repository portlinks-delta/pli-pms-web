import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import blog from "@/models/blog";
import { NextResponse } from "next/server";
import { toZonedTime } from "date-fns-tz";
import crypto from "crypto";
import { verifySignature } from "@/lib/verifySignature";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 },
      );
    }

    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse body first
    const body = await req.json();
    const { title, content, slug, coverImage, tags, scheduledAt, author } =
      body;

    // Check for duplicate slug
    const foundBlog = await blog.findOne({ slug });
    if (foundBlog) {
      return NextResponse.json(
        { error: "Blog already exists!" },
        { status: 409 },
      );
    }

    // Get signature from headers
    const signature = req.headers.get("x-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    // Reconstruct payload EXACTLY as client sent it
    const verificationPayload = {
      title,
      content,
      slug,
      coverImage,
      tags: tags ?? [],
      author,
    };

    // Verify signature
    const isValidSignature = verifySignature(verificationPayload, signature);
    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Convert scheduled date to UTC if provided
    const utcScheduledAt = scheduledAt
      ? toZonedTime(new Date(scheduledAt), "Asia/Kolkata")
      : null;

    // Create blog with additional server-side fields
    const newBlog = await blog.create({
      title,
      content,
      coverImage,
      slug,
      author: session?.userId, // Use session userId, not the author from payload
      tags: tags ?? [],
      status: utcScheduledAt ? "scheduled" : "published",
      scheduledAt: utcScheduledAt,
      publishedAt: utcScheduledAt ? null : new Date(),
      createdBy: session?.userId,
    });

    return NextResponse.json(
      {
        message: "Blog created!",
        blogId: newBlog._id,
        status: newBlog.status,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Blog creation error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        reason: error instanceof Error ? error.message : "Unknown",
      },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 5;
    const dateParam = searchParams.get("date");
    const skip = (page - 1) * limit;
    const search = searchParams.get("search") || "";

    const session = await getSession();
    const isAdmin = session?.role === "admin";

    // Build filter
    const filter: any = isAdmin
      ? {}
      : {
          status: "published",
          $or: [{ publishedAt: { $lte: new Date() } }, { publishedAt: null }],
        };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    if (dateParam) {
      const startOfDayIST = new Date(`${dateParam}T00:00:00`);
      const endOfDayIST = new Date(`${dateParam}T23:59:59.999`);
      const startUTC = toZonedTime(startOfDayIST, "Asia/Kolkata");
      const endUTC = toZonedTime(endOfDayIST, "Asia/Kolkata");

      filter.createdAt = {
        $gte: startUTC,
        $lte: endUTC,
      };
    }

    const [blogs, total] = await Promise.all([
      blog
        .find(filter)
        .select(
          "title content coverImage slug createdAt updatedAt tags author isSponsored comments isPremium status scheduledAt",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      blog.countDocuments(filter),
    ]);

    return NextResponse.json({
      blogs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Blog fetch error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
