import dbConnect from "@/lib/mongodb";
import ads from "@/models/ads";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { adId } = await req.json();

    if (!adId) {
      return NextResponse.json({ error: "Missing adId" }, { status: 400 });
    }

    await dbConnect();

    await ads.findByIdAndUpdate(adId, {
      $inc: { views: 1 },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
