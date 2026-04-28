import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LetterheadConfig from "@/models/letterheadConfig";
import { getSession } from "@/lib/getSession";

/**
 * GET /api/letterhead-config
 * Returns all letterhead templates.
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const config = await LetterheadConfig.find({}).sort({ createdAt: -1 });

    return NextResponse.json({ config }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/letterhead-config
 * Creates a new letterhead template.
 */
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    // If it's the first template being created, make it default automatically
    const count = await LetterheadConfig.countDocuments();
    if (count === 0) {
      body.isDefault = true;
    }

    const newConfig = await LetterheadConfig.create(body);

    return NextResponse.json({ config: newConfig }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
