// app/api/news/adjacent/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import news from "@/models/news";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const currentSlug = searchParams.get("currentSlug");

    if (!currentSlug) {
      return NextResponse.json(
        { error: "currentSlug is required" },
        { status: 400 },
      );
    }

    // Get the current news by slug to find its date
    const currentNews = await news.findOne({ slug: currentSlug });

    if (!currentNews) {
      return NextResponse.json({ error: "News not found" }, { status: 404 });
    }

    // Find the previous news (older, created before current)
    const prevNews = await news
      .findOne({
        createdAt: { $lt: currentNews.createdAt },
        status: "published", // Only published news
      })
      .sort({ createdAt: -1 }) // Most recent before current
      .select("_id slug title createdAt");

    // Find the next news (newer, created after current)
    const nextNews = await news
      .findOne({
        createdAt: { $gt: currentNews.createdAt },
        status: "published", // Only published news
      })
      .sort({ createdAt: 1 }) // Oldest after current
      .select("_id slug title createdAt");

    return NextResponse.json({
      prev: prevNews
        ? {
            _id: prevNews._id.toString(),
            slug: prevNews.slug,
            title: prevNews.title,
            createdAt: prevNews.createdAt.toISOString(),
          }
        : null,
      next: nextNews
        ? {
            _id: nextNews._id.toString(),
            slug: nextNews.slug,
            title: nextNews.title,
            createdAt: nextNews.createdAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    console.error("Error fetching adjacent news:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal Server Error",
      },
      { status: 500 },
    );
  }
}
