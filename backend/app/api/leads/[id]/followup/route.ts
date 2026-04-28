import { NextResponse } from "next/server";
import Lead from "@/models/lead";
import dbConnect from "@/lib/mongodb";

// POST - Add a follow-up entry to a lead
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

    const lead = await Lead.findById(id);
    if (!lead) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (lead.followUps.length >= 4) {
      return NextResponse.json(
        { error: "Maximum follow-up limit (4) reached" },
        { status: 400 }
      );
    }

    lead.followUps.push({
      followup_Date: followup_Date ? new Date(followup_Date) : new Date(),
      remarks: remarks.trim(),
      outcome: outcome || "Pending",
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
    });

    // Handle status updates
    if (status) {
      lead.leadStatus = status;
      lead.leadStatusDateTime = new Date();
    } else if (outcome === "Converted" || outcome === "Cancelled") {
      lead.leadStatus = outcome;
      lead.leadStatusDateTime = new Date();
    } else if (lead.leadStatus === "New") {
      // Default to "In Progress" if currently "New" and a follow-up is added
      lead.leadStatus = "In Progress";
      lead.leadStatusDateTime = new Date();
    }

    await lead.save();
    await lead.populate("clientReference");

    return NextResponse.json(lead);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
