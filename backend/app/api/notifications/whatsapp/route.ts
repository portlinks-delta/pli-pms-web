
// app/api/notifications/whatsapp/route.ts
import { NextResponse } from "next/server";
import NotificationConfig from "@/models/notification";
import { seedNotificationConfigs } from "@/notifications/seedNotification";
import dbConnect from "@/lib/mongodb";

export async function GET() {
  try {
    await dbConnect();
    await seedNotificationConfigs(); // Ensure defaults exist
    const configs = await NotificationConfig.find().sort({ createdAt: 1 });
    return NextResponse.json(configs);
  } catch (error) {
    console.error("[GET /api/notifications/whatsapp]", error);
    return NextResponse.json({ success: false, message: "Failed to fetch" }, { status: 500 });
  }
}