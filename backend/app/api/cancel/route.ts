import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lead from "@/models/lead";
import Quotation from "@/models/quotation";
import Project from "@/models/project";
import Ticket from "@/models/ticket";
import Client from "@/models/client"; // To ensure it's registered for populate

export async function GET() {
  try {
    await dbConnect();

    // 1. Fetch Cancelled Leads
    const leads = await Lead.find({ leadStatus: "Cancelled" })
      .populate("clientReference")
      .lean();

    // 2. Fetch Cancelled Quotations
    const quotations = await Quotation.find({ quotationStatus: "Cancelled" })
      .populate("client")
      .lean();

    // 3. Fetch Closed/Terminated/Cancelled Projects
    const projects = await Project.find({
      $or: [
        { pipelineStatus: "Closed" },
        { "termination.exitType": { $in: ["Terminate", "Discontinue", "Cancelled"] } }
      ]
    })
      .populate("client")
      .lean();

    // 4. Fetch Closed Tickets
    const tickets = await Ticket.find({ status: "Closed" })
      .populate("clientReference")
      .lean();

    // Standardize the data
    const standardizedItems = [
      ...leads.map((item: any) => ({
        id: item._id,
        title: item.clientReference?.companyName || "Unknown Lead",
        type: "Lead",
        status: item.leadStatus,
        date: item.updatedAt || item.leadStatusDateTime,
        reason: item.cancelReason || "No reason provided",
      })),
      ...quotations.map((item: any) => ({
        id: item._id,
        title: item.productReference || item.projectScopeDescription || "Unknown Quotation",
        type: "Quotation",
        status: item.quotationStatus,
        date: item.updatedAt || item.quotationDate,
        reason: item.cancelReason || "No reason provided",
      })),
      ...projects.map((item: any) => ({
        id: item._id,
        title: item.projectName,
        type: "Project",
        status: item.pipelineStatus === "Closed" ? "Closed" : (item.termination?.exitType || "Terminated"),
        date: item.updatedAt || item.termination?.dateTime,
        reason: item.termination?.reason || "No reason provided",
      })),
      ...tickets.map((item: any) => ({
        id: item._id,
        title: `${item.ticketNumber}: ${item.title}`,
        type: "Ticket",
        status: item.status,
        date: item.updatedAt || item.actionTakenDateTime,
        reason: item.cancelReason || "No reason provided",
      }))
    ];

    // Sort by date newest first
    standardizedItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json(standardizedItems);
  } catch (error: any) {
    console.error("Error fetching cancelled items:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch items" },
      { status: 500 }
    );
  }
}