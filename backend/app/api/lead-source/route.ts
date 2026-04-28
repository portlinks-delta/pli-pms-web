import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LeadSource from "@/models/leadSource";

export async function GET() {
  await dbConnect();

  const data = await LeadSource.find().sort({ createdAt: -1 });

  return NextResponse.json({ success: true, data });
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    const body = await req.json();

    // Basic validation
    if (!body.sourceName) {
      return NextResponse.json(
        { success: false, message: "Source name is required" },
        { status: 400 }
      );
    }

    const existing = await LeadSource.findOne({
      sourceName: body.sourceName,
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Source already exists" },
        { status: 400 }
      );
    }

    const created = await LeadSource.create({
      sourceName: body.sourceName,
      description: body.description || "",
      isActive: true,
    });

    return NextResponse.json(
      { success: true, data: created },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}