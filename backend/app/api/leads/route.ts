import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lead from "@/models/lead";
import Client from "@/models/client";
import Product from "@/models/product";

export async function GET(request: Request) {
  try {
    await dbConnect();

    // Auto-cancel leads with >= 4 followups and 4th followup is older than 2 days
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    await Lead.updateMany(
      {
        leadStatus: { $in: ["New", "In Progress"] },
        "followUps.3.followup_Date": { $lte: twoDaysAgo }
      },
      {
        $set: {
          leadStatus: "Cancelled",
          cancelReason: "Auto-cancelled: Reached maximum limit of 4 follow-ups and 2 days grace period expired."
        }
      }
    );

    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "9");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "All";
    const sortBy = searchParams.get("sortBy") || "Newest";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const filter: any = {};

    // Date filter (only if valid)
    if (startDate || endDate) {
      filter.inquiryDate = {}; // Initialize object

      if (startDate) {
        const startDateObj = new Date(startDate);
        if (!isNaN(startDateObj.getTime())) {
          filter.inquiryDate.$gte = startDateObj;
        }
      }

      if (endDate) {
        const endDateObj = new Date(endDate);
        if (!isNaN(endDateObj.getTime())) {
          endDateObj.setHours(23, 59, 59, 999);
          filter.inquiryDate.$lte = endDateObj;
        }
      }

      // If neither $gte nor $lte was set (both invalid), remove the filter
      if (Object.keys(filter.inquiryDate).length === 0) {
        delete filter.inquiryDate;
      }
    }

    // Status filter
    if (status !== "All") {
      filter.leadStatus = status;
    }

    // Search filter
    if (search) {
      const searchRegex = { $regex: search, $options: "i" };

      const matchingClients = await Client.find({
        $or: [
          { companyName: searchRegex },
          { clientName: searchRegex },
          { contactNumber: searchRegex },
        ],
      }).select("_id");

      const clientIds = matchingClients.map((c) => c._id);

      const matchingProducts = await Product.find({
        $or: [
          { type: searchRegex },
          { subType: searchRegex },
          { subSubType: searchRegex },
        ],
      }).select("_id");

      const productIds = matchingProducts.map((p) => p._id);

      filter.$or = [
        { leadId: searchRegex },
        { notes: searchRegex },
        { referenceName: searchRegex },
        { referenceNumber: searchRegex },
        { clientReference: { $in: clientIds } },
        { productReference: { $in: productIds } },
      ];
    }

    const total = await Lead.countDocuments(filter);

    let leads;

    if (sortBy.startsWith("Company")) {
      const sortDirection = sortBy === "Company-A-Z" ? 1 : -1;

      leads = await Lead.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: "clients",
            localField: "clientReference",
            foreignField: "_id",
            as: "clientReference",
          },
        },
        { $unwind: { path: "$clientReference", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "products",
            localField: "productReference",
            foreignField: "_id",
            as: "productReference",
          },
        },
        { $unwind: { path: "$productReference", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "leadsources",
            localField: "sourceReference",
            foreignField: "_id",
            as: "sourceReference",
          },
        },
        { $unwind: { path: "$sourceReference", preserveNullAndEmptyArrays: true } },
        { $sort: { "clientReference.companyName": sortDirection } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ]);
    } else {
      let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
      if (sortBy === "Oldest") sortOption = { createdAt: 1 };
      if (sortBy === "ID-ASC") sortOption = { leadId: 1 };
      if (sortBy === "ID-DESC") sortOption = { leadId: -1 };

      leads = await Lead.find(filter)
        .populate("clientReference")
        .populate("productReference")
        .populate("sourceReference")
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit);
    }

    // Status counts (excluding the current status filter)
    const statusBaseFilter = { ...filter };
    delete statusBaseFilter.leadStatus;

    const counts = await Lead.aggregate([
      { $match: statusBaseFilter },
      { $group: { _id: "$leadStatus", count: { $sum: 1 } } },
    ]);

    const statusCounts: Record<string, number> = {
      New: 0,
      "In Progress": 0,
      Converted: 0,
      Cancelled: 0,
    };

    counts.forEach((c) => {
      if (c._id === "New") statusCounts.New = c.count;
      else if (c._id === "In Progress") statusCounts["In Progress"] = c.count;
      else if (c._id === "Converted") statusCounts.Converted = c.count;
      else if (c._id === "Cancelled" || c._id === "Rejected")
        statusCounts.Cancelled += c.count;
    });

    return NextResponse.json({
      leads,
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      statusCounts,
    });
  } catch (error: unknown) {
    console.error("Leads API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const { newClientData, ...leadData } = body;

    let clientReference = leadData.clientReference;

    if (newClientData) {
      const newClient = new Client(newClientData);
      await newClient.save();
      clientReference = newClient._id;
    }

    if (!clientReference) {
      return NextResponse.json(
        { error: "Client reference is required" },
        { status: 400 },
      );
    }

    const newLead = new Lead({
      ...leadData,
      clientReference,
    });

    await newLead.save();

    await newLead.populate([
      "clientReference",
      "productReference",
      "sourceReference",
    ]);

    return NextResponse.json(newLead, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating lead:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
