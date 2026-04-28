import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import { verifySignature } from "@/lib/verifySignature";
import navbar from "@/models/navbar";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const session = await getSession();
    if (session?.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized" },
        {
          status: 401,
        },
      );
    }

    const body = await req.json();

    const signature = req.headers.get("x-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }
    const isValidSignature = verifySignature(body, signature);

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    if (!body.items || !Array.isArray(body.items)) {
      return NextResponse.json(
        { error: "All fields are required!" },
        {
          status: 400,
        },
      );
    }

    // Use findOneAndUpdate with upsert to either update or create
    const updatedNavbar = await navbar.findOneAndUpdate(
      {}, // Empty filter to match the first/only document
      { items: body.items },
      {
        new: true,
        upsert: true,
      },
    );

    return NextResponse.json({
      message: "Navbar updated successfully",
      data: updatedNavbar,
      status: 200,
    });
  } catch (error) {
    console.error("Navbar POST error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    await dbConnect();

    const foundNavbar = await navbar.findOne();

    return NextResponse.json(
      { items: foundNavbar?.items || [] },
      { status: 200 },
    );
  } catch (error) {
    console.error("Navbar GET error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
