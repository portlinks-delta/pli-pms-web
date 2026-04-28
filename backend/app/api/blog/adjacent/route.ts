import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import blog from "@/models/blog";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const currentId = searchParams.get("currentId");

    if (!currentId) {
      return NextResponse.json(
        { error: "Current blog ID is required" },
        { status: 400 }
      );
    }
    // current blog
    const currentBlog = await blog.findById(currentId);

    if (!currentBlog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // previous blog
    const prevBlog = await blog
      .findOne({
        createdAt: { $lt: currentBlog.createdAt },
        _id: { $ne: currentId },
      })
      .sort({ createdAt: -1 })
      .select("_id slug title createdAt");

    // next blog
    const nextBlog = await blog
      .findOne({
        createdAt: { $gt: currentBlog.createdAt },
        _id: { $ne: currentId },
      })
      .sort({ createdAt: 1 })
      .select("_id slug title createdAt");

    return NextResponse.json({
      prev: prevBlog
        ? {
            _id: prevBlog._id.toString(),
            slug: prevBlog.slug,
            title: prevBlog.title,
            createdAt: prevBlog.createdAt.toISOString(),
          }
        : null,
      next: nextBlog
        ? {
            _id: nextBlog._id.toString(),
            slug: nextBlog.slug,
            title: nextBlog.title,
            createdAt: nextBlog.createdAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    console.error("Error fetching adjacent Blog:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
