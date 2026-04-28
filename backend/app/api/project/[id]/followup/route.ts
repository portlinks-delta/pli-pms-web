import { NextResponse } from "next/server";
import Project from "@/models/project";
import dbConnect from "@/lib/mongodb";

// POST - Add a follow-up entry to a project
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    const { remarks, outcome, nextFollowUpDate, status } = body;

    if (!remarks || !remarks.trim()) {
      return NextResponse.json(
        { error: "Remarks are required" },
        { status: 400 },
      );
    }

    const update: any = {
      $push: {
        followUps: {
          followup_Date: new Date(),
          remarks: remarks.trim(),
          outcome: outcome || "Pending",
          nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
        },
      },
    };

    // Update pipelineStatus if provided or based on outcome
    if (status) {
      update.$set = { pipelineStatus: status };
    } else if (outcome === "Converted" || outcome === "Cancelled") {
      update.$set = { 
        pipelineStatus: outcome === "Converted" ? "Closed" : "On Hold", // Mapping outcomes to pipeline statuses if needed
      };
    }

    const project = await Project.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("client");

    if (!project) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
