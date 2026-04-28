import { NextResponse } from "next/server";
import Quotation from "@/models/quotation";
import dbConnect from "@/lib/mongodb";

// POST - Add a follow-up entry to a quotation
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    const { remarks, outcome, nextFollowUpDate, status, followup_Date } = body;

    if (!remarks || !remarks.trim()) {
      return NextResponse.json(
        { error: "Remarks are required" },
        { status: 400 },
      );
    }

    const quotation = await Quotation.findById(id);
    if (!quotation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (quotation.followUps.length >= 4) {
      return NextResponse.json(
        { error: "Maximum follow-up limit (4) reached" },
        { status: 400 }
      );
    }

    quotation.followUps.push({
      followup_Date: followup_Date ? new Date(followup_Date) : new Date(),
      remarks: remarks.trim(),
      outcome: outcome || "Pending",
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
    });

    // Handle status updates
    if (status) {
      quotation.quotationStatus = status;
    } else if (outcome === "Converted" || outcome === "Cancelled") {
      quotation.quotationStatus = outcome;
    } else if (quotation.quotationStatus === "Sent") {
      // Default to "Follow-up" if currently "Sent" and a follow-up is added
      quotation.quotationStatus = "Follow-up";
    }

    await quotation.save();
    await quotation.populate("client");
    await quotation.populate("lead");
    console.log("quotation : ", quotation);
    return NextResponse.json(quotation);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
