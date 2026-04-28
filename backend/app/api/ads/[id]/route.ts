import dbConnect from "@/lib/mongodb";
import { verifySignature } from "@/lib/verifySignature";
import ads from "@/models/ads";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const { id } = await params;

    const {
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

    const updatedAd = await ads.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updatedAd) {
      return NextResponse.json({ message: "Ad not found" }, { status: 404 });
    }

    return NextResponse.json(updatedAd);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { message: "Ad ID is required" },
        { status: 404 },
      );
    }
    const deletedAd = await ads.findByIdAndDelete(id);

    if (!deletedAd) {
      return NextResponse.json({ message: "Ad not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Ad deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const ad = await ads.findById(id);
    if (!ad) {
      return NextResponse.json({ message: "Ad not found" }, { status: 404 });
    }
    return NextResponse.json(ad);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
