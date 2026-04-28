import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import newsletter from "@/models/newsletter";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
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

    const newsLetter = await newsletter.findById(id).sort({ createdAt: -1 });
    return NextResponse.json({ newsLetter }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
