import dbConnect from "@/lib/mongodb";
import news from "@/models/news";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { category } = await req.json();

    const categorisedNews = await news.find({
      tags: category,
      status: "published",
    });

    return NextResponse.json({ categorisedNews }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
