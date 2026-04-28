import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import news from "@/models/news";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { error: "Please login to continue!" },
      { status: 401 }
    );
  }
  if (session?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 5;
  const skip = (page - 1) * limit;
  try {
    await dbConnect();
    const [foundNews, total] = await Promise.all([
      news.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),

      news.countDocuments(),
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
