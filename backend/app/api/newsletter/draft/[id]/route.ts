import dbConnect from "@/lib/mongodb";
import newsletter from "@/models/newsletter";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const newsLetter = await newsletter.findByIdAndDelete(id);
    return NextResponse.json({ newsLetter }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
