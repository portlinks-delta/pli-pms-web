import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabelConfig from "@/models/labelConfig";
import { getSession } from "@/lib/getSession";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const config = await LabelConfig.findOne({ userId: session.userId });

    return NextResponse.json({ overrides: config?.overrides || [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { overrides } = await req.json();

    await dbConnect();
    const config = await LabelConfig.findOneAndUpdate(
      { userId: session.userId },
      { overrides },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, overrides: config.overrides });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}