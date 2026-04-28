import "@/models";
import { NextRequest, NextResponse } from "next/server";
import { getSession, SessionPayload } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import blog from "@/models/blog";
import { PlainBlog } from "@/types";

/* ----------  GET  ---------- */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const foundBlog = await blog.findOne({ slug }).populate("author");
    if (!foundBlog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const sanitized: PlainBlog = {
      _id: foundBlog._id?.toString() ?? "",
      title: foundBlog.title?.toString() ?? "",
      content: foundBlog.content?.toString() ?? "",
      slug: foundBlog.slug?.toString() ?? "",
      author: foundBlog.author,
      tags: foundBlog.tags?.map((t: any) => t.toString()) ?? [],
      coverImage: foundBlog.coverImage?.toString() ?? "",
      createdAt: foundBlog.createdAt?.toISOString() ?? "",
      updatedAt: foundBlog.updatedAt?.toISOString() ?? "",
    };

    return NextResponse.json(sanitized, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Server error" + error },
      { status: 500 },
    );
  }
}

/* ----------  PUT  ---------- */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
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

    const { slug } = await params;
    const { title, content, coverImage, tags } = await request.json();

    const found = await blog.findOne({ slug });
    if (!found) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const updated = await blog.findOneAndUpdate(
      { slug },
      {
        title,
        content,
        coverImage,
        tags: tags ?? [],
        author: session.userId,
      },
      { new: true },
    );

    return NextResponse.json(
      { message: "News updated successfully", updatedNews: updated },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

/* ----------  DELETE  ---------- */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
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

    const { slug } = await params;
    const deleted = await blog.findOneAndDelete({ slug });

    return NextResponse.json(
      { message: "News deleted successfully", deletedBlog: deleted },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
