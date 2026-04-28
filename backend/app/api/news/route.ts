import { getSession, SessionPayload } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import { newsSchema } from "@/lib/validation/news.schema";
import { validateForm } from "@/lib/validation/validate";
import { verifySignature } from "@/lib/verifySignature";
import news from "@/models/news";
import { fromZonedTime } from "date-fns-tz";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const session = (await getSession()) as SessionPayload;

    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 },
      );
    }
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      title,
      description,
      content,
      slug,
      coverImage,
      tags,
      author,
      isSponsored,
      isPremium,
      scheduledDate,
    } = await req.json();

    const utcScheduledAt = scheduledDate
      ? fromZonedTime(scheduledDate, "Asia/Kolkata")
      : null;

    const { success, errors } = validateForm(newsSchema, {
      title,
      description,
      content,
      slug,
      coverImage,
      tags,
      author,
      isSponsored,
      isPremium,
    });

    if (!success) {
      return NextResponse.json(
        { error: `Invalid request payload`, details: errors },
        { status: 400 },
      );
    }

    const payload = {
      title,
      description,
      slug,
      content,
      coverImage,
      tags: tags ? tags : [],
      author: author,
    };

    const signature = req.headers.get("x-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }

    const isValidSignature = verifySignature(payload, signature);

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const foundNews = await news.findOne({ slug: slug });
    if (foundNews) {
      return NextResponse.json(
        { error: "News already exists" },
        { status: 500 },
      );
    }

    const newNews = await news.create({
      title,
      description,
      slug,
      content,
      coverImage,
      tags: tags ? tags : [],
      isSponsored,
      isPremium,
      author: author ?? session.userId,
      status: utcScheduledAt ? "scheduled" : "published",
      scheduledAt: utcScheduledAt,
    });

    if (!newNews) {
      return NextResponse.json(
        { error: "Failed to create news" },
        { status: 500 },
      );
    }

    return NextResponse.json(newNews, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      NextResponse.json({ error: "News already exists" }, { status: 500 });
    } else {
      NextResponse.json({ error: "Server error" }, { status: 500 });
    }
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const session = (await getSession()) as SessionPayload;
  const admin = session?.role === "admin";

  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 5;
  const topic = searchParams.get("topic") || "";
  const dateParam = searchParams.get("date");
  const skip = (page - 1) * limit;

  try {
    await dbConnect();

    const filter: any = admin
      ? {}
      : {
          status: "published",
          $or: [{ scheduledAt: null }, { scheduledAt: { $exists: false } }],
        };

    // topic wise sort
    if (topic) {
      filter.tags = {
        $regex: topic,
        $options: "i",
      };
    }

    // date wise sort
    if (dateParam) {
      const selectedDate = new Date(dateParam);
      selectedDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(selectedDate);
      nextDay.setDate(nextDay.getDate() + 1);

      // filter by exact date news
      filter.createdAt = {
        $gte: selectedDate,
        $lt: nextDay,
      };
    }

    const [foundNews, total] = await Promise.all([
      news
        .find(filter)
        .select(
          "title content coverImage slug createdAt updatedAt tags author description isSponsored isPremium",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      news.countDocuments(filter),
    ]);

    return NextResponse.json({
      foundNews,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
