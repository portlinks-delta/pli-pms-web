import dbConnect from "@/lib/mongodb";
import blog from "@/models/blog";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const blogByAuthor = await blog
      .find({ author: id })
      .sort({ createdAt: -1 })
      .select("_id title slug coverImage createdAt tags ")
      .lean();
    return NextResponse.json({ blogByAuthor }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
