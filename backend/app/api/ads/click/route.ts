import { NextResponse } from "next/server";
import Ads from "@/models/ads";
import dbConnect from "@/lib/mongodb";
import ads from "@/models/ads";

export async function POST(req: Request) {
  try {
    const { adId } = await req.json();

    if (!adId) {
      return NextResponse.json({ error: "adId required" }, { status: 400 });
    }

    await dbConnect();

    await ads.findByIdAndUpdate(adId, {
      $inc: { clicks: 1 },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    await dbConnect();

    const clicksData = await ads.find({}).sort({ clicks: -1 });

    return NextResponse.json({ clicksData }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
