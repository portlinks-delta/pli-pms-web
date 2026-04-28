import dbConnect from "@/lib/mongodb";
import news from "@/models/news";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const newsByAuthor = await news
      .find({ author: id })
      .sort({ createdAt: -1 })
      .select("_id title slug coverImage createdAt tags ")
      .lean();
    return NextResponse.json({ newsByAuthor }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
