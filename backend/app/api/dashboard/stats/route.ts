// import { NextResponse } from "next/server";
// import dbConnect from "@/lib/mongodb";
// import Client from "@/models/client";
// import quotation from "@/models/quotation";
// import project from "@/models/project";
// import { getSession } from "@/lib/getSession";

// export async function GET() {
//   try {
//     const session = await getSession();
//     if (!session || (session.role !== "admin")) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     await dbConnect();

//     // 1. Total Clients
//     const totalClients = await Client.countDocuments({ isActive: true });

//     // 2. Total Bill (Sum of commercial from Approved/Converted quotations)
//     const totalBillResult = await quotation.aggregate([
//       {
//         $match: {
//           quotationStatus: { $in: ["Approved", "Converted"] }
//         }
//       },
//       {
//         $group: {
//           _id: null,
//           total: { $sum: "$commercial" }
//         }
//       }
//     ]);
//     const totalBill = totalBillResult[0]?.total || 0;

//     // 3. Service Progress (Active projects)
//     const activeprojects = await project.countDocuments({ pipelineStatus: "Active" });

//     // 4. Total Payment Collection (Sum of received payments from external services)
//     const paymentCollectionResult = await project.aggregate([
//       { $unwind: "$externalServices" },
//       {
//         $match: {
//           "externalServices.billingStatus": "Received"
//         }
//       },
//       {
//         $group: {
//           _id: null,
//           total: { $sum: "$externalServices.amount" }
//         }
//       }
//     ]);
//     const totalPaymentCollection = paymentCollectionResult[0]?.total || 0;

//     return NextResponse.json({
//       totalClients,
//       totalBill,
//       activeprojects,
//       totalPaymentCollection,
//     }, { status: 200 });
//   } catch (error: any) {
//     console.error("Dashboard Stats Error:", error);
//     return NextResponse.json({
//       error: "Internal Server Error",
//       message: error.message,
//       stack: error.stack
//     }, { status: 500 });
//   }
// }



import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Lead from '@/models/lead';
import Quotation from '@/models/quotation';
import Project from '@/models/project';
import Ticket from '@/models/ticket';
import Client from '@/models/client';
import Product from '@/models/product';
import "@/models/client"

// --- UTILITIES (camelCase adapted) ---

const getFYRange = (fy: string | null) => {
  if (!fy || fy === 'all') return { isFY: false, filter: {}, startYear: 0, endYear: 0 };
  const [startYear, endYear] = fy.split('-').map(Number);
  return {
    isFY: true,
    startYear,
    endYear,
    filter: { $gte: new Date(startYear, 3, 1), $lte: new Date(endYear, 2, 31, 23, 59, 59) }
  };
};

const formatMonthlyTrends = (leadsAgg: any[], quotesAgg: any[], forecastAgg: any[], projectsAgg: any[], fyRange: any, customCount?: number) => {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trends = [];
  const count = customCount || (fyRange.isFY ? 12 : 6);

  for (let i = 0; i < count; i++) {
    let m: number, y: number;
    if (fyRange.isFY) {
      m = (3 + i) % 12 + 1; // Start from April (month 4)
      y = m >= 4 ? fyRange.startYear : fyRange.endYear;
    } else {
      const d = new Date();
      d.setMonth(d.getMonth() - (count - 1 - i));
      m = d.getMonth() + 1;
      y = d.getFullYear();
    }

    const lMatch = leadsAgg.find((l: any) => l._id.month === m && l._id.year === y);
    const qMatch = quotesAgg.find((q: any) => q._id.month === m && q._id.year === y);
    const fMatch = forecastAgg.find((f: any) => f._id.month === m && f._id.year === y);
    const pMatch = projectsAgg.find((p: any) => p._id.month === m && p._id.year === y);

    trends.push({
      name: `${monthNames[m - 1]}${fyRange.isFY ? '' : ` '${String(y).slice(-2)}`}`,
      Leads: lMatch?.count || 0,
      Quotations: qMatch?.count || 0,
      Revenue: pMatch?.totalValue || 0,
      Forecast: fMatch?.totalValue || 0,
      Projects: pMatch?.count || 0
    });
  }
  return trends;
};

const formatActivities = (leads: any[], quotes: any[], projects: any[], tickets: any[]) => {
  return [
    ...leads.map(l => ({
      type: 'lead',
      id: l._id,
      title: (typeof l.productReference === 'object' ? l.productReference?.subSubType : l.productReference) || l.clientReference?.companyName || l.clientReference?.clientName || 'Untitled lead',
      date: l.updatedAt || l.createdAt,
      status: l.leadStatus
    })),
    ...quotes.map(q => ({
      type: 'quotation',
      id: q._id,
      title: (typeof q.productReference === 'object' ? q.productReference?.subSubType : q.productReference) || q.client?.companyName || q.client?.clientName || 'Untitled quote',
      date: q.updatedAt || q.createdAt,
      status: q.quotationStatus
    })),
    ...projects.map(p => ({
      type: 'project',
      id: p._id,
      title: p.projectName,
      date: p.updatedAt || p.createdAt,
      status: p.pipelineStatus
    })),
    ...tickets.map(t => ({
      type: 'ticket',
      id: t._id,
      title: t.title,
      date: t.updatedAt || t.createdAt,
      status: t.status
    }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// Simple server‑side cache
let statsCache: { data: any, timestamp: number } | null = null;
const STATS_CACHE_TTL = 1000 * 60 * 2; // 2 minutes

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const fy = searchParams.get('fy');
    const forceRefresh = searchParams.get('refresh') === 'true';

    const now = Date.now();
    const cacheKey = fy || 'current';
    if (!forceRefresh && statsCache && (now - statsCache.timestamp < STATS_CACHE_TTL) && statsCache.data.fy === fy) {
      return NextResponse.json(statsCache.data.payload);
    }

    const fyRange = getFYRange(fy);
    const dateFilter = fyRange.filter;
    const isFY = fyRange.isFY;

    // --- Trends Parameters ---
    let trendsCount = isFY ? 12 : 6;
    let trendFilter: any = isFY ? dateFilter : { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) };

    if (fy === 'all') {
      const earliestLead = await Lead.findOne({}).sort({ inquiryDate: 1 }).lean();
      if (earliestLead && earliestLead.inquiryDate) {
        const start = new Date(earliestLead.inquiryDate);
        const end = new Date();
        trendsCount = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
        trendFilter = {}; // All history
      }
    }

    const [
      leadCount,
      quoteCount,
      activeProjCount,
      openTicketCount,
      commValueActive,
      commValueConverted,
      leadStats,
      projectPhases,
      projectPriorities,
      ticketPriorities,
      monthlyLeads,
      monthlyQuotes,
      monthlyForecast,
      monthlyProjects,
      recentLeads,
      recentQuotes,
      recentProjects,
      recentTickets,
      upcomingProjects,
      allProjCount,
      topClientsAgg,
      staffDistAgg,
      avgDurationAgg,
      topServicesAgg,
      avgLeadToQuoteAgg,
      avgQuoteToProjectAgg,
      detailedPrevData = [0, 0, 0, [], []]
    ] = await Promise.all([
      Lead.countDocuments(isFY ? { inquiryDate: dateFilter } : {}),
      Quotation.countDocuments(isFY ? { quotationDate: dateFilter } : {}),
      Project.countDocuments(isFY ? { "startDetails.startDate": dateFilter, pipelineStatus: 'Active' } : { pipelineStatus: 'Active' }),
      Ticket.countDocuments({ status: { $ne: 'Closed' }, ...(isFY ? { raisedDateTime: dateFilter } : {}) }),
      // Active projects commercial value
      Project.aggregate([
        { $match: { pipelineStatus: 'Active', ...(isFY ? { "startDetails.startDate": dateFilter } : {}) } },
        { $group: { _id: null, total: { $sum: "$startDetails.costing" } } }
      ]),
      // Converted quotations commercial value
      Quotation.aggregate([
        { $match: { quotationStatus: 'Converted', ...(isFY ? { quotationDate: dateFilter } : {}) } },
        { $group: { _id: null, total: { $sum: "$commercial" } } }
      ]),
      // Lead status distribution
      Lead.aggregate([
        { $match: isFY ? { inquiryDate: dateFilter } : {} },
        { $group: { _id: "$leadStatus", count: { $sum: 1 } } }
      ]),
      // Project phase distribution (derived from uat/deployment/delivery statuses)
      Project.aggregate([
        { $match: { ...(isFY ? { "startDetails.startDate": dateFilter } : {}) } },
        {
          $project: {
            phase: {
              $switch: {
                branches: [
                  { case: { $eq: ["$delivery.deliveryStatus", "Delivered"] }, then: "Go-Live" },
                  { case: { $eq: ["$deployment.deploymentStatus", "Success"] }, then: "Delivery" },
                  { case: { $eq: ["$uat.uatStatus", "Approved"] }, then: "Deployment" }
                ],
                default: "UAT"
              }
            }
          }
        },
        { $group: { _id: "$phase", count: { $sum: 1 } } }
      ]),
      // Project priority distribution
      Project.aggregate([
        { $match: { ...(isFY ? { "startDetails.startDate": dateFilter } : {}) } },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ]),
      // Ticket priority distribution (open only)
      Ticket.aggregate([
        { $match: { status: { $ne: 'Closed' }, ...(isFY ? { raisedDateTime: dateFilter } : {}) } },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ]),
      // Monthly lead counts
      Lead.aggregate([
        { $match: fy === 'all' ? {} : { inquiryDate: trendFilter } },
        { $group: { _id: { month: { $month: "$inquiryDate" }, year: { $year: "$inquiryDate" } }, count: { $sum: 1 } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),
      // Monthly quotation counts
      Quotation.aggregate([
        { $match: fy === 'all' ? {} : { quotationDate: trendFilter } },
        { $group: { _id: { month: { $month: "$quotationDate" }, year: { $year: "$quotationDate" } }, count: { $sum: 1 } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),
      // Monthly forecast (approved quotations value)
      Quotation.aggregate([
        { $match: { ...(fy === 'all' ? {} : { quotationDate: trendFilter }), quotationStatus: { $in: ['Approved', 'Sent', 'Follow-up', 'Converted'] } } },
        { $group: { _id: { month: { $month: "$quotationDate" }, year: { $year: "$quotationDate" } }, totalValue: { $sum: "$commercial" } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),
      // Monthly project revenue (costing by start date)
      Project.aggregate([
        { $match: { ...(fy === 'all' ? {} : { "startDetails.startDate": trendFilter }) } },
        { $group: { _id: { month: { $month: "$startDetails.startDate" }, year: { $year: "$startDetails.startDate" } }, count: { $sum: 1 }, totalValue: { $sum: "$startDetails.costing" } } },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ]),
      // Recent leads (last 6)
      Lead.find({})
        .populate('clientReference', 'companyName clientName')
        .sort({ updatedAt: -1 }).limit(6).lean(),
      // Recent quotations
      Quotation.find({})
        .populate('client', 'companyName clientName')
        .sort({ updatedAt: -1 }).limit(6).lean(),
      // Recent projects
      Project.find({}).sort({ updatedAt: -1 }).limit(6).lean(),
      // Recent tickets
      Ticket.find({}).sort({ updatedAt: -1 }).limit(6).lean(),
      // Upcoming deadlines (active/on hold projects with end date)
      Project.find({ pipelineStatus: { $in: ['Active', 'On Hold'] }, "startDetails.endDate": { $exists: true, $ne: null } })
        .sort({ "startDetails.endDate": 1 }).limit(5).lean(),
      // Total projects count (for conversion rate)
      Project.countDocuments(isFY ? { "startDetails.startDate": dateFilter } : {}),
      // Top clients by active project value
      Project.aggregate([
        { $match: { pipelineStatus: 'Active', ...(isFY ? { "startDetails.startDate": dateFilter } : {}) } },
        { $group: { _id: "$client", totalValue: { $sum: "$startDetails.costing" } } },
        { $sort: { totalValue: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'clients', localField: '_id', foreignField: '_id', as: 'client' } },
        { $unwind: '$client' },
        { $project: { name: { $ifNull: ['$client.companyName', '$client.clientName'] }, value: '$totalValue' } }
      ]),
      // Staff workload (assigned person counts)
      Project.aggregate([
        { $match: { pipelineStatus: 'Active' } },
        { $group: { _id: "$startDetails.assignedPerson", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { name: { $ifNull: ["$_id", "Unassigned"] }, value: "$count" } }
      ]),
      // Average project completion time (days from start to end)
      Project.aggregate([
        { $match: { "startDetails.startDate": { $exists: true }, "startDetails.endDate": { $exists: true } } },
        { $project: { duration: { $divide: [{ $subtract: ["$startDetails.endDate", "$startDetails.startDate"] }, 86400000] } } },
        { $group: { _id: null, avg: { $avg: "$duration" } } }
      ]),
      // Top services (by lead count)
      Lead.aggregate([
        { $match: isFY ? { inquiryDate: dateFilter } : {} },
        { $group: { _id: "$productReference", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { name: { $ifNull: ["$_id", "Unknown Service"] }, value: '$count' } }
      ]),
      // Average lead to quotation time (days)
      Quotation.aggregate([
        { $match: { lead: { $exists: true }, ...(isFY ? { quotationDate: dateFilter } : {}) } },
        { $lookup: { from: 'leads', localField: 'lead', foreignField: '_id', as: 'lead' } },
        { $unwind: '$lead' },
        { $project: { days: { $divide: [{ $subtract: ["$quotationDate", "$lead.inquiryDate"] }, 86400000] } } },
        { $group: { _id: null, avg: { $avg: "$days" } } }
      ]),
      // Average quotation to project time (days)
      Project.aggregate([
        { $match: { quotation: { $exists: true }, ...(isFY ? { "startDetails.startDate": dateFilter } : {}) } },
        { $lookup: { from: 'quotations', localField: 'quotation', foreignField: '_id', as: 'quote' } },
        { $unwind: '$quote' },
        { $project: { days: { $divide: [{ $subtract: ["$startDetails.startDate", "$quote.quotationDate"] }, 86400000] } } },
        { $group: { _id: null, avg: { $avg: "$days" } } }
      ]),
      // Previous FY data (if FY selected)
      (isFY ? Promise.all([
        Lead.countDocuments({ inquiryDate: { $gte: new Date(fyRange.startYear - 1, 3, 1), $lte: new Date(fyRange.endYear - 1, 2, 31, 23, 59, 59) } }),
        Quotation.countDocuments({ quotationDate: { $gte: new Date(fyRange.startYear - 1, 3, 1), $lte: new Date(fyRange.endYear - 1, 2, 31, 23, 59, 59) } }),
        Project.countDocuments({ "startDetails.startDate": { $gte: new Date(fyRange.startYear - 1, 3, 1), $lte: new Date(fyRange.endYear - 1, 2, 31, 23, 59, 59) } }),
        Project.aggregate([{ $match: { "startDetails.startDate": { $gte: new Date(fyRange.startYear - 1, 3, 1), $lte: new Date(fyRange.endYear - 1, 2, 31, 23, 59, 59) } } }, { $group: { _id: null, total: { $sum: "$startDetails.costing" } } }]),
        Quotation.aggregate([{ $match: { quotationDate: { $gte: new Date(fyRange.startYear - 1, 3, 1), $lte: new Date(fyRange.endYear - 1, 2, 31, 23, 59, 59) } } }, { $group: { _id: null, total: { $sum: "$commercial" } } }])
      ]) : Promise.resolve([0, 0, 0, [], []])) as Promise<[number, number, number, any[], any[]]>
    ]);

    const [prevLeadCount, prevQuoteCount, prevProjCount, prevCommValueActiveAgg, prevCommValueConvertedAgg] = detailedPrevData;

    const currentTotal = commValueActive[0]?.total || 0;
    const previousTotalValue = prevCommValueActiveAgg[0]?.total || 0;
    const totalConvertedCurrent = commValueConverted[0]?.total || 0;
    const totalConvertedPrev = prevCommValueConvertedAgg[0]?.total || 0;

    const calculateRate = (curr: number, prev: number) => {
      if (!isFY) return null;
      if (prev === 0 && curr > 0) return "+100%";
      if (prev === 0) return "0.0%";
      return `${(curr >= prev ? '+' : '')}${((curr - prev) / prev * 100).toFixed(1)}%`;
    };

    // --- Detailed breakdown aggregations (lead, quote, project, ticket) ---
    const leadDateMatch = isFY ? { inquiryDate: dateFilter } : {};
    const quoteDateMatch = isFY ? { quotationDate: dateFilter } : {};
    const projDateMatch = isFY ? { "startDetails.startDate": dateFilter } : {};
    const ticketDateMatch = isFY ? { raisedDateTime: dateFilter } : {};

    const [
      leadFollowupAgg,
      leadAvgConvAgg,
      quoteStatusAgg,
      quotePipelineValueAgg,
      projPipelineAgg,
      projPhaseDetailAgg,
      projHighPriorityCount,
      projOverdueCount,
      projTotalCostingAgg,
      ticketAllStatusAgg,
      ticketOpenPriorityAgg,
      ticketAvgResolutionAgg
    ] = await Promise.all([
      // Lead follow‑ups
      Lead.aggregate([
        { $match: leadDateMatch },
        {
          $project: {
            hasFollowUps: { $gt: [{ $size: { $ifNull: ["$followUps", []] } }, 0] },
            hasPendingFU: { $gt: [{ $size: { $filter: { input: { $ifNull: ["$followUps", []] }, as: "fu", cond: { $eq: ["$$fu.outcome", "Pending"] } } } }, 0] }
          }
        },
        { $group: { _id: null, withFollowUps: { $sum: { $cond: ["$hasFollowUps", 1, 0] } }, pendingFollowUps: { $sum: { $cond: ["$hasPendingFU", 1, 0] } } } }
      ]),
      // Lead avg days to conversion
      Lead.aggregate([
        { $match: { ...leadDateMatch, leadStatus: 'Converted', leadStatusDateTime: { $exists: true } } },
        { $project: { days: { $divide: [{ $subtract: ["$leadStatusDateTime", "$inquiryDate"] }, 86400000] } } },
        { $group: { _id: null, avg: { $avg: "$days" } } }
      ]),
      // Quotation status breakdown
      Quotation.aggregate([
        { $match: quoteDateMatch },
        { $group: { _id: "$quotationStatus", count: { $sum: 1 } } }
      ]),
      // Quotation pipeline value (non‑rejected)
      Quotation.aggregate([
        { $match: { ...quoteDateMatch, quotationStatus: { $nin: ['Rejected'] } } },
        { $group: { _id: null, total: { $sum: "$commercial" }, avg: { $avg: "$commercial" }, withFollowUps: { $sum: { $cond: [{ $gt: [{ $size: { $ifNull: ["$followUps", []] } }, 0] }, 1, 0] } } } }
      ]),
      // Project pipeline status breakdown
      Project.aggregate([
        { $match: projDateMatch },
        { $group: { _id: "$pipelineStatus", count: { $sum: 1 } } }
      ]),
      // Project detailed phase (UAT/Deployment/Delivery/Go-Live)
      Project.aggregate([
        { $match: projDateMatch },
        {
          $project: {
            phase: {
              $switch: {
                branches: [
                  { case: { $eq: ["$delivery.deliveryStatus", "Delivered"] }, then: "Go-Live" },
                  { case: { $eq: ["$deployment.deploymentStatus", "Success"] }, then: "Delivery" },
                  { case: { $eq: ["$uat.uatStatus", "Approved"] }, then: "Deployment" }
                ],
                default: "UAT"
              }
            }
          }
        },
        { $group: { _id: "$phase", count: { $sum: 1 } } }
      ]),
      // High priority projects
      Project.countDocuments({ ...projDateMatch, priority: 'High' }),
      // Overdue projects (active/on hold, end date passed, no go‑live)
      Project.countDocuments({
        ...projDateMatch,
        pipelineStatus: { $ne: 'Closed' },
        "startDetails.endDate": { $lt: new Date(), $exists: true },
        "goLive.goLiveDate": { $exists: false }
      }),
      // Total costing of active projects
      Project.aggregate([
        { $match: { ...projDateMatch, pipelineStatus: 'Active' } },
        { $group: { _id: null, total: { $sum: "$startDetails.costing" } } }
      ]),
      // Ticket status breakdown (all)
      Ticket.aggregate([
        { $match: ticketDateMatch },
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]),
      // Ticket priority for open tickets
      Ticket.aggregate([
        { $match: { ...ticketDateMatch, status: { $ne: 'Closed' } } },
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ]),
      // Average resolution time for closed tickets
      Ticket.aggregate([
        { $match: { ...ticketDateMatch, status: 'Closed', actionTakenDateTime: { $exists: true } } },
        { $project: { days: { $divide: [{ $subtract: ["$actionTakenDateTime", "$raisedDateTime"] }, 86400000] } } },
        { $group: { _id: null, avg: { $avg: "$days" } } }
      ])
    ]);

    // Build breakdown maps
    const leadStatusMap: Record<string, number> = {};
    leadStats.forEach((s: any) => { leadStatusMap[s._id || 'Unknown'] = s.count; });

    const quoteStatusMap: Record<string, number> = {};
    quoteStatusAgg.forEach((s: any) => { quoteStatusMap[s._id || 'Unknown'] = s.count; });

    const projPipelineMap: Record<string, number> = {};
    projPipelineAgg.forEach((s: any) => { projPipelineMap[s._id || 'Active'] = s.count; });

    const projPhaseMap: Record<string, number> = {};
    projPhaseDetailAgg.forEach((s: any) => { projPhaseMap[s._id] = s.count; });

    const ticketStatusMap: Record<string, number> = {};
    ticketAllStatusAgg.forEach((s: any) => { ticketStatusMap[s._id || 'Open'] = s.count; });

    const ticketPriorityMap: Record<string, number> = {};
    ticketOpenPriorityAgg.forEach((s: any) => { ticketPriorityMap[s._id || 'Medium'] = s.count; });

    // --- Build final payload (all camelCase) ---
    const payload = {
      stats: {
        totalLeads: leadCount,
        totalQuotations: quoteCount,
        totalActiveProjects: activeProjCount,
        totalOpenTickets: openTicketCount,
        leadGrowth: calculateRate(leadCount, prevLeadCount),
        quoteGrowth: calculateRate(quoteCount, prevQuoteCount),
        activeProjectsGrowth: calculateRate(activeProjCount, prevProjCount)
      },
      commercialValue: {
        activeProjects: currentTotal,
        activeProjectsRate: calculateRate(currentTotal, previousTotalValue),
        totalConvertedQuotes: totalConvertedCurrent,
        totalConvertedQuotesRate: calculateRate(totalConvertedCurrent, totalConvertedPrev),
        avgQuoteValue: quoteCount > 0 ? (totalConvertedCurrent / quoteCount) : 0,
        avgProjectValue: activeProjCount > 0 ? (currentTotal / activeProjCount) : 0
      },
      leadBreakdown: {
        new: leadStatusMap['New'] || 0,
        inProgress: leadStatusMap['In Progress'] || 0,
        converted: leadStatusMap['Converted'] || 0,
        cancelled: leadStatusMap['Cancelled'] || 0,
        withFollowUps: leadFollowupAgg[0]?.withFollowUps || 0,
        pendingFollowUps: leadFollowupAgg[0]?.pendingFollowUps || 0,
        avgDaysToConvert: leadAvgConvAgg[0]?.avg ? Math.round(leadAvgConvAgg[0].avg) : 0
      },
      quotationBreakdown: {
        sent: quoteStatusMap['Sent'] || 0,
        followUp: quoteStatusMap['Follow-up'] || 0,
        approved: quoteStatusMap['Approved'] || 0,
        rejected: quoteStatusMap['Rejected'] || 0,
        converted: quoteStatusMap['Converted'] || 0,
        pipelineValue: quotePipelineValueAgg[0]?.total || 0,
        avgQuoteValue: quotePipelineValueAgg[0]?.avg ? Math.round(quotePipelineValueAgg[0].avg) : 0,
        withFollowUps: quotePipelineValueAgg[0]?.withFollowUps || 0
      },
      projectBreakdown: {
        active: projPipelineMap['Active'] || 0,
        onHold: projPipelineMap['On Hold'] || 0,
        closed: projPipelineMap['Closed'] || 0,
        highPriority: projHighPriorityCount,
        uatPhase: projPhaseMap['UAT'] || 0,
        deploymentPhase: projPhaseMap['Deployment'] || 0,
        deliveryPhase: projPhaseMap['Delivery'] || 0,
        goLivePhase: projPhaseMap['Go-Live'] || 0,
        totalCosting: projTotalCostingAgg[0]?.total || 0,
        overdue: projOverdueCount
      },
      ticketBreakdown: {
        open: ticketStatusMap['Open'] || 0,
        inProgress: ticketStatusMap['In_Progress'] || 0,
        closed: ticketStatusMap['Closed'] || 0,
        highPriority: ticketPriorityMap['High'] || 0,
        mediumPriority: ticketPriorityMap['Medium'] || 0,
        lowPriority: ticketPriorityMap['Low'] || 0,
        avgResolutionDays: ticketAvgResolutionAgg[0]?.avg ? Math.round(ticketAvgResolutionAgg[0].avg) : 0
      },
      leadStatusDist: leadStats.map((s: any) => ({ name: s._id || 'Unknown', value: s.count })),
      projectPhaseDist: projectPhases.map((p: any) => ({ name: p._id || 'Not Started', value: p.count })),
      projectPriorityDist: projectPriorities.map((p: any) => ({ name: p._id || 'Normal', value: p.count })),
      ticketPriorityDist: ticketPriorities.map((t: any) => ({ name: t._id || 'Medium', value: t.count })),
      trends: formatMonthlyTrends(monthlyLeads, monthlyQuotes, monthlyForecast, monthlyProjects, fyRange, fy === 'all' ? trendsCount : undefined),
      conversionRates: {
        leadToQuote: leadCount ? ((quoteCount / leadCount) * 100).toFixed(1) : "0.0",
        quoteToProject: quoteCount ? ((allProjCount / quoteCount) * 100).toFixed(1) : "0.0",
        avgCompletionTime: avgDurationAgg[0]?.avg ? Math.round(avgDurationAgg[0].avg) : 0,
        avgLeadToQuoteTime: avgLeadToQuoteAgg[0]?.avg ? Math.round(avgLeadToQuoteAgg[0].avg) : 0,
        avgQuoteToProjectTime: avgQuoteToProjectAgg[0]?.avg ? Math.round(avgQuoteToProjectAgg[0].avg) : 0
      },
      strategic: {
        topClients: topClientsAgg || [],
        topServices: topServicesAgg || [],
        staffDistribution: staffDistAgg || []
      },
      recentActivities: formatActivities(recentLeads, recentQuotes, recentProjects, recentTickets),
      upcomingDeadlines: upcomingProjects.map((p: any) => ({ id: p._id, name: p.projectName, deadline: p.startDetails?.endDate }))
    };

    // Cache the result
    statsCache = {
      data: { fy, payload },
      timestamp: now
    };


    return NextResponse.json(payload);
  } catch (error: any) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}