import { NextResponse } from "next/server";
import Quotation from "@/models/quotation";
import dbConnect from "@/lib/mongodb";
import Lead from "@/models/lead";


export async function GET(request: Request) {
  console.log("GET request for quotations");
  try {
    await dbConnect();

    // Auto-cancel quotations with >= 4 followups and 4th followup older than 2 days
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    await Quotation.updateMany(
      {
        quotationStatus: { $in: ["Sent", "Follow-up"] },
        "followUps.3.followup_Date": { $lte: twoDaysAgo }
      },
      {
        $set: {
          quotationStatus: "Cancelled",
          cancelReason: "Auto-cancelled: Reached maximum limit of 4 follow-ups and 2 days grace period expired."
        }
      }
    );

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "All";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");



    let filter: any = {};

    if (status !== "All" && status !== "") {
      filter.quotationStatus = status;
    }

    if (search) {
      filter.$or = [
        { requirement: { $regex: search, $options: "i" } },
        { clientInfo: { $regex: search, $options: "i" } },
        { project: { $regex: search, $options: "i" } },
        { productReference: { $regex: search, $options: "i" } },
        { "client.companyName": { $regex: search, $options: "i" } } // Note: client is populated later, so we handle search differently if needed
      ];
    }

    if (startDate || endDate) {
      filter.quotationDate = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!isNaN(start.getTime())) filter.quotationDate.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!isNaN(end.getTime())) {
          end.setHours(23, 59, 59, 999);
          filter.quotationDate.$lte = end;
        }
      }
      if (Object.keys(filter.quotationDate).length === 0) delete filter.quotationDate;
    }

    const totalItems = await Quotation.countDocuments(filter);

    const quotations = await Quotation.find(filter)
      .populate("client")
      .populate("lead", "client")
      .populate({ path: "letterheadRef", strictPopulate: false })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Get status counts for all quotations (without status filter)
    const allStatusCounts = await Quotation.aggregate([
      { $group: { _id: "$quotationStatus", count: { $sum: 1 } } }
    ]);

    const statusCounts: Record<string, number> = {
      "Sent": 0,
      "Follow-up": 0,
      "Approved": 0,
      "Converted": 0,
      "Cancelled": 0,
    };
    allStatusCounts.forEach((item: { _id: string; count: number }) => {
      if (statusCounts.hasOwnProperty(item._id)) {
        statusCounts[item._id] = item.count;
      } else {
        // Handle any extra statuses if present
        statusCounts[item._id] = item.count;
      }
    });

    console.log("QUOTATION API : ", quotations);
    return NextResponse.json({
      quotations,
      totalItems,
      page,
      limit,
      totalPages: Math.ceil(totalItems / limit),
      statusCounts,
    });
  } catch (error: any) {
    console.error("Quotation API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const quotation = await Quotation.create(body);

    if (body.lead) {
      await Lead.findByIdAndUpdate(body.lead, { leadStatus: "Converted", leadStatusDateTime: new Date() });
    }

    return NextResponse.json(quotation, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
