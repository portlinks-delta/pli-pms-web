import { NextRequest, NextResponse } from "next/server";
import SubscriberModel from "@/models/subscriber";
// import { sendBulkEmail } from "@/lib/sendBulkEmails";
import dbConnect from "@/lib/mongodb";
import { emailQueue } from "@/lib/emailWorker";

const BATCH_SIZE = 10;
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { subject, content } = await req.json();

    if (!subject || !content) {
      return NextResponse.json(
        { error: "Subject and content required" },
        { status: 400 },
      );
    }

    const subscribers = await SubscriberModel.find({
      status: "subscribed",
    }).select("email name");

    if (!subscribers.length) {
      return NextResponse.json(
        { error: "No subscribers found" },
        { status: 400 },
      );
    }

    // Chunk into batches and enqueue
    for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
      const batch = subscribers.slice(i, i + BATCH_SIZE);
      // EMAIL QUEUE CALLED
      await emailQueue.add(`batch-${i}`, {
        subject,
        content,
        subscribers: batch.map((s) => ({ email: s.email, name: s.name })),
      });
    }

    const totalBatches = Math.ceil(subscribers.length / BATCH_SIZE);

    return NextResponse.json({
      success: true,
      message: `Queued ${subscribers.length} subscribers in ${totalBatches} batches`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to queue" },
      { status: 500 },
    );
  }
}
