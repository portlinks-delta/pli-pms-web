import { getSession } from "@/lib/getSession";
import news from "@/models/news";
import { NextRequest, NextResponse } from "next/server";

// GET BY SLUG
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const foundNews = await news.findOne({ slug }).populate("author");

    if (!foundNews)
      return NextResponse.json({ error: "News not found" }, { status: 404 });

    return NextResponse.json(foundNews, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

// UPDATE BY SLUG
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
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

    const foundNews = await news.findOne({ slug});
    if (!foundNews)
      return NextResponse.json(
        { error: "News not found or unauthorized" },
        { status: 404 },
      );

    const body = await request.json();
    const {
      title,
      description,
      content,
      slug: newSlug,
      coverImage,
      tags,
    } = body;

    if (!title || !description || !content)
      return NextResponse.json(
        { error: "All fields are required!" },
        { status: 400 },
      );

    const updated = await news.findOneAndUpdate(
      { slug, author: session.userId },
      { title, description, content, slug: newSlug, coverImage, tags },
      { new: true },
    );

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

// DELETE BY SLUG
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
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

    // find by slug, then check author
    const foundNews = await news.findOne({ slug });
    if (!foundNews)
      return NextResponse.json({ error: "News not found" }, { status: 404 });

    await news.findOneAndDelete({ slug });

    return NextResponse.json({ message: "News deleted" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
