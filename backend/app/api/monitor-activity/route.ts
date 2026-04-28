import { getSession } from "@/lib/getSession";
import { verifySignature } from "@/lib/verifySignature";
import loginlogs from "@/models/loginlogs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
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

    const { email, ip, success, reason, date } = await req.json();

    const payload = {
      email,
      ip,
      success,
      reason,
      date,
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

    const activity = await loginlogs.create({
      email,
      ip,
      success,
      reason,
      date,
    });
    if (!activity)
      return NextResponse.json({ error: "Failed to save activity!" });

    return NextResponse.json({ activity }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    // if (session?.role !== "admin") {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }
    const activity = await loginlogs.find({}).sort({ date: -1 });
    if (!activity)
      return NextResponse.json({ error: "No activity found" }, { status: 404 });
    return NextResponse.json({ activity }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
