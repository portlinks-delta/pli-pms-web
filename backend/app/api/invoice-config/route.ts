import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import InvoiceConfig from "@/models/invoiceConfig";
import { getSession } from "@/lib/getSession";

/**
 * GET /api/invoice-config
 * Returns the current (singleton) invoice template configuration.
 */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // There is only one config document — upsert on first read if missing
    let config = await InvoiceConfig.findOne({});
    if (!config) {
      config = await InvoiceConfig.create({});
    }

    return NextResponse.json({ config }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/invoice-config
 * Creates or updates the singleton invoice template configuration.
 */
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await request.json();

    // Remove fields that shouldn't be overwritten by client
    delete body._id;
    delete body.__v;
    delete body.createdAt;
    delete body.updatedAt;

    const config = await InvoiceConfig.findOneAndUpdate(
      {}, // singleton — match the single document
      { $set: body },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json({ config }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
