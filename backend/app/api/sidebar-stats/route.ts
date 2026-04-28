import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Client from "@/models/client";
import Lead from "@/models/lead";
import Project from "@/models/project";
import Quotation from "@/models/quotation";
import Ticket from "@/models/ticket";
import Contact from "@/models/contact";
import News from "@/models/news";
import Blog from "@/models/blog";
import Subscriber from "@/models/subscriber";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await dbConnect();

    const clientsCount = await Client.countDocuments({});
    const leadsCount = await Lead.countDocuments({});
    const quotationsCount = await Quotation.countDocuments({});
    const ticketsCount = await Ticket.countDocuments({});
    const contactsCount = await Contact.countDocuments({});
    const newsCount = await News.countDocuments({});
    const blogsCount = await Blog.countDocuments({});

    const subscribersCount = await Subscriber.countDocuments({});

    const allProjects = await Project.find({}).lean();
    let convertedCount = 0;
    let inProgressCount = 0;
    let uatCount = 0;
    let deliveredCount = 0;
    let cancelledProjectsCount = 0;


    allProjects.forEach((p: any) => {
      // 1. Cancelled Projects
      if (
        p.pipelineStatus === "Closed" ||
        ["Terminate", "Discontinue", "Cancelled"].includes(p.termination?.exitType)
      ) {
        cancelledProjectsCount++;
      }

      // 2. Delivered Projects (Matches phase filter in UI)
      if (p.startDetails?.phase?.toLowerCase().includes("delivered") || p.startDetails?.phase?.toLowerCase().includes("go-live phase")) {
        deliveredCount++;
      }

      // 3. UAT Projects (Matches UI filter: status exists and is not Pending)
      const uatStatus = p.uat?.status || p.uat?.uatStatus;
      if (uatStatus && uatStatus !== "Pending") {
        uatCount++;
      }

      // 4. In-Progress: ANY project with Active pipeline status
      if (p.pipelineStatus === "Active" && p.startDetails?.phase !== "Initiated") {
        inProgressCount++;
      }

      // 5. Converted: No lead attached OR lead is Converted
      //  initiatedCount
      if (p.startDetails?.phase === "Initiated") {
        convertedCount++;
      }
    });

    // Cancelled count needs to include Leads, Quotations, and Tickets as well
    const cancelledLeads = await Lead.countDocuments({ leadStatus: "Cancelled" });
    const cancelledQuotations = await Quotation.countDocuments({ quotationStatus: "Cancelled" });
    const cancelledTickets = await Ticket.countDocuments({ status: "Closed" });
    const cancelledCount = cancelledProjectsCount + cancelledLeads + cancelledQuotations + cancelledTickets;

    // Follow-ups: count records that have at least one follow-up entry
    const leadFollowUps = await Lead.countDocuments({ "followUps.0": { $exists: true } });
    const quotationFollowUps = await Quotation.countDocuments({ "followUps.0": { $exists: true } });
    const projectFollowUps = await Project.countDocuments({ "followUps.0": { $exists: true } });
    const projectFollowUpsCount = leadFollowUps + quotationFollowUps + projectFollowUps;

    return NextResponse.json(
      {
        clients: clientsCount,
        leads: leadsCount,
        converted: convertedCount,
        quotations: quotationsCount,
        tickets: ticketsCount,
        contacts: contactsCount,
        news: newsCount,
        blogs: blogsCount,
        subscribers: subscribersCount,
        inProgress: inProgressCount,
        uat: uatCount,
        delivered: deliveredCount,
        cancelled: cancelledCount,
        projectFollowUps: projectFollowUpsCount,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Sidebar stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats", message: error.message },
      { status: 500 }
    );
  }
}
