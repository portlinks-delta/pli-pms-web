import dbConnect from "@/lib/mongodb";
import { verifySignature } from "@/lib/verifySignature";
import ads from "@/models/ads";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const {
      text,
      description,
      images,
      cta,
      ctaUrl,
      targetPage,
      placement,
      isActive,
      scheduledFor,
      expiresAt,
      popupTrigger,
      popupDelay,
      popupFrequency,
      displayDuration,
      isPopup,
    } = await req.json();

    if (!text || !cta || !targetPage) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    const payload = {
      text,
      description,
      images,
      cta,
      ctaUrl,
      targetPage,
      placement,
      isActive,
      isPopup,
      scheduledFor,
      expiresAt,
      popupTrigger,
      popupDelay,
      popupFrequency,
      displayDuration,
    };

    const signature = req.headers.get("x-signature");

    if (!verifySignature(payload, signature!)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const createdAd = await ads.create(payload);

    return NextResponse.json(createdAd, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);

    if (searchParams) {
      const page = searchParams.get("for");
      const placement = searchParams.get("placement");

      const filter: any = {};

      if (page) {
        filter.targetPage = { $in: [page] };
      }

      if (placement) {
        filter.placement = placement;
      }

      const adsList = await ads.find(filter);

      return NextResponse.json(adsList);
    } else {
      const adsList = await ads.find({});
      return NextResponse.json(adsList);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
