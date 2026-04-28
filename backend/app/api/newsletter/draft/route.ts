import dbConnect from "@/lib/mongodb";
import { getSession, SessionPayload } from "@/lib/getSession";
import { NextRequest, NextResponse } from "next/server";
import newsletter from "@/models/newsletter";
import { verifySignature } from "@/lib/verifySignature";

export async function GET(req: NextRequest) {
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

    const newsLetter = await newsletter
      .find({ status: "draft" })
      .sort({ createdAt: -1 });

    return NextResponse.json({ newsLetter }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
export async function POST(req: NextRequest) {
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

    const { subject, content, status } = await req.json();

    if (!subject || !content) {
      return NextResponse.json({ error: "All fields are required!" });
    }

    const payload = {
      subject,
      content,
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

    const newsLetter = await newsletter.create({
      subject,
      content,
      status,
    });

    if (!newsLetter) {
      return NextResponse.json({ error: "Failed to save draft!" });
    }

    return NextResponse.json({ message: "Newsletter sent successfully!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
export async function PUT(req: NextRequest) {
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

    const { subject, content, _id } = await req.json();

    if (!subject || !content) {
      return NextResponse.json({ error: "All fields are required!" });
    }

    const newsLetter = await newsletter.findOneAndUpdate(
      { _id },
      {
        subject,
        content,
        status: "draft",
      },
    );

    if (!newsLetter) {
      return NextResponse.json({ error: "Failed to update draft!" });
    }

    return NextResponse.json({ message: "Newsletter updated successfully!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
