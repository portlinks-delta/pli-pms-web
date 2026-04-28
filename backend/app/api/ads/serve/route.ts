import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Ads from "@/models/ads";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = req.nextUrl;

    const placement = searchParams.get("placement");
    const target = searchParams.get("target");
    const limit = Math.min(Number(searchParams.get("limit") || 5), 20);

    const filter: any = {
      isActive: true,
    };

    if (placement) {
      filter.placement = placement;
    }
    if (target) {
      filter.targetPage = { $in: [target] };
    }

    const ads = await Ads.aggregate([
      { $match: filter },
      { $sample: { size: limit } },
    ]);

    return NextResponse.json({
      ads,
      total: ads.length,
    });
  } catch (err) {
    console.error("Ads serve error:", err);

    return NextResponse.json(
      { ads: [], error: "Failed to fetch ads" },
      { status: 500 },
    );
  }
}
