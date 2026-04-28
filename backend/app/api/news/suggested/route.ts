export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import news from "@/models/news";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const currentId = request.nextUrl.searchParams.get("currentId");

    if (!currentId) {
      return NextResponse.json(
        { error: "currentId is required" },
        { status: 400 },
      );
    }

    const suggestedNews = await news
      .find({ _id: { $ne: currentId }, status: "published" })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("_id title slug description coverImage createdAt");

    return NextResponse.json(suggestedNews);
  } catch (error) {
    console.error("Suggested news error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
