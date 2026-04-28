import "@/models";
import dbConnect from "@/lib/mongodb";
import SubscriberModel from "@/models/subscriber";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/getSession";
import { verifySignature } from "@/lib/verifySignature";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, name, phone, interests, authorInterst } = await req.json();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email" },
        { status: 400 },
      );
    }

    const payload = {
      email,
      status: "subscribed",
      name,
      phone,
      authorInterst,
      interests,
    };

    const signature = req.headers.get("x-signature");
    console.log("signature", signature)
    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }
    const isValidSignature = verifySignature(payload, signature);
    console.log("isValidSignature", isValidSignature)
    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const subscriber = await SubscriberModel.findOne({ email });
    if (subscriber) {
      return NextResponse.json(
        { error: "Already subscribed!" },
        { status: 409 },
      );
    }
    const subs = await SubscriberModel.create({
      email,
      status: "subscribed",
      name,
      phone,
      authorInterst,
      interests,
    });
    return NextResponse.json(subs, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page")) || 1;
    const limit = Number(searchParams.get("limit")) || 10;
    const skip = (page - 1) * limit;
    const search = searchParams.get("search") || "";

    const filter = search ? { email: { $regex: search, $options: "i" } } : {};

    const [total, subscribers] = await Promise.all([
      await SubscriberModel.countDocuments(),
      await SubscriberModel.find(filter)
        .populate("authorInterst")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    return NextResponse.json({
      subscribers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
