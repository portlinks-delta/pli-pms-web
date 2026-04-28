import { NextResponse } from "next/server";
import Client from "@/models/client";
import dbConnect from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "All";
    const sortBy = searchParams.get("sortBy") || "Newest";

    const query: any = {};

    if (status === "Inactive") query.isActive = false;
    if (status === "Active") query.isActive = true;

    if (search) {
      const regex = new RegExp(search, "i");

      query.$or = [
        { companyName: regex },
        { clientId: regex },
        { clientName: regex },
        { contactNumber: regex },
        { email: regex },
        { location: regex },
      ];
    }
    let sortOption: any = { createdAt: -1 };

    if (sortBy === "Company-A-Z") sortOption = { companyName: 1 };
    if (sortBy === "Company-Z-A") sortOption = { companyName: -1 };
    if (sortBy === "ID-ASC") sortOption = { clientId: 1 };
    if (sortBy === "ID-DESC") sortOption = { clientId: -1 };

    const totalItems = await Client.countDocuments(query);

    const clients = await Client.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);
    return NextResponse.json({
      clients,
      totalItems,
      page,
      limit,
      totalPages: Math.ceil(totalItems / limit),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const data = await request.json();
    const existing = await Client.findOne({
      companyName: {
        $regex: new RegExp(`^${data.companyName}$`, "i"),
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A client with this company name already exists." },
        { status: 400 },
      );
    }
    const newClient = new Client(data);
    await newClient.save();
    return NextResponse.json(newClient, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "A client with this company name already exists." },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
