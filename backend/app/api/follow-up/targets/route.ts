import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lead from "@/models/lead";
import Quotation from "@/models/quotation";
import Project from "@/models/project";
import "@/models/client";

export async function GET() {
  try {
    await dbConnect();

    const [leads, quotations, projects] = await Promise.all([
      Lead.find().populate("clientReference").lean(),
      Quotation.find().populate("client").lean(),
      Project.find().populate("client").lean(),
    ]);

    const targets = [
      ...leads.map((l: any) => ({
        id: l._id,
        name: `${(l.clientReference?.companyName || l.clientReference?.Company_Name || "N/A")} - ${l.productReference || "No Product"}`,
        type: "Lead",
        status: l.leadStatus,
        client: l.clientReference,
        product: l.productReference,
      })),
      ...quotations.map((q: any) => ({
        id: q._id,
        name: `${(q.client?.companyName || q.client?.Company_Name || "N/A")} - ${q.productReference || "No Product"}`,
        type: "Quotation",
        status: q.quotationStatus,
        client: q.client,
        product: q.productReference,
      })),
      ...projects.map((p: any) => ({
        id: p._id,
        name: `${(p.client?.companyName || p.client?.Company_Name || "N/A")} - ${p.product || "No Product"}`,
        type: "Project",
        status: p.pipelineStatus,
        client: p.client,
        product: p.product,
      })),
    ];

    return NextResponse.json(targets);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
