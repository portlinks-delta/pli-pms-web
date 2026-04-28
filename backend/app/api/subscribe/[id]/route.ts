import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/getSession";
import SubscriberModel from "@/models/subscriber";
import dbConnect from "@/lib/mongodb";
import { verifySignature } from "@/lib/verifySignature";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { status } = await req.json();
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

    const { id } = await params;
    if (!["subscribed", "unsubscribed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const subscriber = await SubscriberModel.findById(id);
    if (!subscriber) {
      return NextResponse.json(
        { error: "Subscriber not found" },
        { status: 404 },
      );
    }

    const payload = {
      status,
    };

    const signature = req.headers.get("x-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }
    const isValidSignature = verifySignature(payload, signature);

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const updatedSubscriber = await SubscriberModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );

    return NextResponse.json(
      { message: "Status updated", updatedSubscriber },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const { id } = await params;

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

    const deletedSubscriber = await SubscriberModel.findByIdAndDelete(id);

    if (!deletedSubscriber) {
      return NextResponse.json(
        { error: "Subscriber not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Subscriber deleted", deletedSubscriber },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error }, { status: 500 });
  }
}
