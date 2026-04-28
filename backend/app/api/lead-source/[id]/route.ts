import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import leadSource from "@/models/leadSource";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const { id } = await params;
  const body = await req.json();
  const updated = await leadSource.findByIdAndUpdate(id, body, { new: true });
  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const { id } = await params;
  await leadSource.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}