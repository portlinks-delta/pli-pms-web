// app/api/notifications/whatsapp/[id]/route.ts
import dbConnect from "@/lib/mongodb";
import Notification from "@/models/notification";
import { NextRequest, NextResponse } from "next/server";

// GET single config
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const config = await Notification.findById(id);
    if (!config) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to fetch" }, { status: 500 });
  }
}

// PUT — update notification config (contacts, channel toggles, active state)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const body = await req.json();
    const { id } = await params;
    // Whitelist updatable fields
    const allowedFields = ["enableWhatsapp", "enableEmail", "contacts", "isActive"];
    const update: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) update[field] = body[field];
    }

    const updated = await Notification.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!updated) return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("[PUT /api/notifications/whatsapp/:id]", error);
    return NextResponse.json({ success: false, message: "Failed to update" }, { status: 500 });
  }
}