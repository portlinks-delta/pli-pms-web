import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Project from "@/models/project";
import Quotation from "@/models/quotation";
import Lead from "@/models/lead";
import "@/models"
export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const filter: any = {};

    // Existing filters
    const pipelineStatus = searchParams.get("pipelineStatus");
    if (pipelineStatus && pipelineStatus !== "All") {
      filter.pipelineStatus = pipelineStatus;
    }

    const phase = searchParams.get("phase");
    const onlyInitiated = searchParams.get("onlyInitiated") === "true";
    const excludeInitiated = searchParams.get("excludeInitiated") === "true";

    if (phase && phase !== "All") {
      filter["startDetails.phase"] = { $regex: phase, $options: "i" };
    } else if (onlyInitiated) {
      filter["startDetails.phase"] = { $regex: /^initiated$/i };
    } else if (excludeInitiated) {
      filter["startDetails.phase"] = { $nin: [/^initiated$/i] };
    }

    const priority = searchParams.get("priority");
    if (priority && priority !== "All") {
      filter.priority = priority;
    }

    // Date range filter (based on project creation or startDate)
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    if (startDate || endDate) {
      filter.createdAt = {}; // or use startDetails.startDate if you prefer
      if (startDate) {
        const s = new Date(startDate);
        if (!isNaN(s.getTime())) filter.createdAt.$gte = s;
      }
      if (endDate) {
        const e = new Date(endDate);
        if (!isNaN(e.getTime())) {
          e.setHours(23, 59, 59, 999);
          filter.createdAt.$lte = e;
        }
      }
      if (Object.keys(filter.createdAt).length === 0) delete filter.createdAt;
    }

    const leadStatus = searchParams.get("leadStatus");

    let filteredProjects = await Project.find(filter)
      .populate("client")
      .populate("lead")
      .populate("quotation")
      .sort({ createdAt: -1 });

    if (leadStatus && leadStatus !== "All") {
      filteredProjects = filteredProjects.filter((p: any) => {
        if (!p.lead) return leadStatus === "Converted";
        // For Converted status, additionally check that phase is "Initiated"
        if (leadStatus === "Converted") {
          return p.lead?.leadStatus === "Converted" && p.startDetails?.phase === "Initiated";
        }
        return p.lead?.leadStatus === leadStatus;
      });
    }

    // Calculate aggregated counts for dashboard
    const counts = {
      UAT: 0,
      DEPLOYMENT: 0,
      DELIVERY: 0,
      GOLIVE: 0,
      Initiated: 0,
    };

    // Calculate counts from all active projects (ignoring leadStatus filter for global dashboard metrics)
    const activeProjects = await Project.find({});
    activeProjects.forEach((p: any) => {
      const phase = p.startDetails?.phase?.toUpperCase() || "";
      if (phase.includes("UAT")) counts.UAT++;
      if (phase.includes("Initiated")) counts.Initiated++;
      if (phase.includes("DEPLOYMENT")) counts.DEPLOYMENT++;
      if (phase.includes("DELIVERY")) counts.DELIVERY++;
      if (phase.includes("GO-LIVE") || phase.includes("GOLIVE") || phase.includes("CONFIG")) counts.GOLIVE++;
    });

    return NextResponse.json({ allProjects: filteredProjects, counts }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();

    const project = new Project(body);
    await project.save();

    // If there is an associated lead, mark it as Converted
    if (body.lead) {
      await Lead.findByIdAndUpdate(body.lead, { leadStatus: "Converted" });
    }

    // If there is an associated quotation, mark it as Converted
    if (body.quotation) {
      const updatedQuotation = await Quotation.findByIdAndUpdate(body.quotation, {
        quotationStatus: "Converted"
      });
      // Also update associated lead if any
      if (updatedQuotation?.lead) {
        await Lead.findByIdAndUpdate(updatedQuotation.lead, { leadStatus: "Converted" });
      }
    }

    return NextResponse.json(project, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}