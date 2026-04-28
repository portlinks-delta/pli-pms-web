import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lead from "@/models/lead";
import Quotation from "@/models/quotation";
import Project from "@/models/project";
import "@/models/client"; // Ensure Client model is registered
import { triggerNotification } from "@/notifications/triggerNotification";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "all";

    let followUps: any[] = [];

    if (type === "all" || type === "lead") {
      const leads = await Lead.find({ "followUps.0": { $exists: true } })
        .populate("clientReference")
        .sort({ updatedAt: -1 })
        .lean();

      leads.forEach((lead: any) => {
        (lead.followUps || []).forEach((f: any) => {
          followUps.push({
            ...f,
            _id: f._id,
            parentType: "Lead",
            parentId: lead._id,
            client: lead.clientReference,
            product: lead.productReference,
            assignedTo: lead.assignedTo,
            createdAt: lead.createdAt
          });
        });
      });
    }

    if (type === "all" || type === "quotation") {
      const quotations = await Quotation.find({ "followUps.0": { $exists: true } })
        .populate("client")
        .sort({ updatedAt: -1 })
        .lean();

      quotations.forEach((quote: any) => {
        (quote.followUps || []).forEach((f: any) => {
          followUps.push({
            ...f,
            _id: f._id,
            parentType: "Quotation",
            parentId: quote._id,
            client: quote.client,
            product: quote.productReference,
            assignedTo: quote.assignedTo,
            createdAt: quote.createdAt
          });
        });
      });
    }

    if (type === "all" || type === "project") {
      const projects = await Project.find({ "followUps.0": { $exists: true } })
        .populate("clientReference")
        .sort({ updatedAt: -1 })
        .lean();

      projects.forEach((proj: any) => {
        (proj.followUps || []).forEach((f: any) => {
          followUps.push({
            ...f,
            _id: f._id,
            parentType: "Project",
            parentId: proj._id,
            client: proj.client,
            product: proj.product,
            assignedTo: proj.assignedPerson,
            createdAt: proj.createdAt,
            pipelineStatus: proj.pipelineStatus
          });
        });
      });
    }

    // Sort by followup_Date descending
    followUps.sort((a, b) => {
      const dateA = new Date(a.followup_Date || a.createdAt).getTime();
      const dateB = new Date(b.followup_Date || b.createdAt).getTime();
      return dateB - dateA;
    });

    return NextResponse.json(followUps);
  } catch (error: any) {
    console.error("Follow-up fetch error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { parentId, parentType, remarks, outcome, nextFollowUpDate, status } = body;

    if (!parentId || !parentType || !remarks) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let result;
    const updateData = { remarks, outcome, nextFollowUpDate, status };

    // We can directly call the respective internal APIs or handle it here
    // For simplicity and efficiency, let's handle it here
    if (parentType === "Lead") {
      const lead = await Lead.findById(parentId);
      if (!lead) {
        return NextResponse.json({ error: "Lead not found" }, { status: 404 });
      }

      const followUpCount = (lead.followUps?.length || 0) + 1;
      const inquiryDate = new Date(lead.inquiryDate);
      const today = new Date();
      const diffDays = (today.getTime() - inquiryDate.getTime()) / (1000 * 3600 * 24);

      let finalStatus = status;
      let extraUpdates: any = {};

      if (followUpCount >= 4 && diffDays >= 45 && lead.leadStatus !== "Converted") {
        finalStatus = "Cancelled";
        extraUpdates.cancelReason = "Automatic cancellation: 4+ follow-ups and 45+ days since inquiry";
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

      if (finalStatus || Object.keys(extraUpdates).length > 0) {
        update.$set = { ...extraUpdates };
        if (finalStatus) {
          update.$set.leadStatus = finalStatus;
          update.$set.leadStatusDateTime = new Date();
        }
      }

      result = await Lead.findByIdAndUpdate(parentId, update, { new: true }).populate("clientReference");
      
      if (result) {
        await triggerNotification("lead_followup", {
          leadName: (result.clientReference as any)?.companyName || (result.clientReference as any)?.clientName || "Unknown",
          assignedTo: result.assignedTo || "Unassigned",
          daysSinceContact: 0 // New follow-up added today
        });
      }
    } else if (parentType === "Quotation") {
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
      if (status) {
        update.$set = { quotationStatus: status };
      }
      result = await Quotation.findByIdAndUpdate(parentId, update, { new: true }).populate("client");
      
      if (result) {
        await triggerNotification("quotation_followup", {
          quotationId: result._id.toString(),
          clientName: (result.client as any)?.companyName || (result.client as any)?.clientName || "Unknown",
          amount: result.commercial || 0,
          sentDate: new Date(result.quotationDate || result.createdAt).toLocaleDateString()
        });
      }
    } else if (parentType === "Project") {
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
      if (status) {
        update.$set = { pipelineStatus: status };
      }
      result = await Project.findByIdAndUpdate(parentId, update, { new: true });
    }

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { followUpId, parentId, parentType, remarks, outcome, nextFollowUpDate, status } = body;

    if (!followUpId || !parentId || !parentType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let result;
    const setData: any = {
      "followUps.$.remarks": remarks,
      "followUps.$.outcome": outcome,
      "followUps.$.nextFollowUpDate": nextFollowUpDate ? new Date(nextFollowUpDate) : undefined,
    };

    if (parentType === "Lead") {
      if (status) setData.leadStatus = status;
      result = await Lead.updateOne(
        { _id: parentId, "followUps._id": followUpId },
        { $set: setData }
      );
    } else if (parentType === "Quotation") {
      if (status) setData.quotationStatus = status;
      result = await Quotation.updateOne(
        { _id: parentId, "followUps._id": followUpId },
        { $set: setData }
      );
    } else if (parentType === "Project") {
      if (status) setData.pipelineStatus = status;
      result = await Project.updateOne(
        { _id: parentId, "followUps._id": followUpId },
        { $set: setData }
      );
    }

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const followUpId = searchParams.get("id");
    const parentId = searchParams.get("parentId");
    const parentType = searchParams.get("parentType");

    if (!followUpId || !parentId || !parentType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let result;
    if (parentType === "Lead") {
      result = await Lead.updateOne(
        { _id: parentId },
        { $pull: { followUps: { _id: followUpId } } }
      );
    } else if (parentType === "Quotation") {
      result = await Quotation.updateOne(
        { _id: parentId },
        { $pull: { followUps: { _id: followUpId } } }
      );
    } else if (parentType === "Project") {
      result = await Project.updateOne(
        { _id: parentId },
        { $pull: { followUps: { _id: followUpId } } }
      );
    }

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

