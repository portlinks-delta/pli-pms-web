import { NextResponse } from "next/server";
import Client from "@/models/client";
import dbConnect from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const { id } = await params;

    const data = await request.json();

    if (data.companyName) {
      const existing = await Client.findOne({
        companyName: {
          $regex: new RegExp(`^${data.companyName}$`, "i"),
        },
        _id: { $ne: id },
      });

      if (existing) {
        return NextResponse.json(
          { error: "A client with this company name already exists." },
          { status: 400 },
        );
      }
    }

    const updatedClient = await Client.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updatedClient) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json(updatedClient);
  } catch (error: unknown) {
    const err = error as { code?: number; message?: string };
    if (err.code === 11000) {
      return NextResponse.json(
        { error: "A client with this company name already exists." },
        { status: 400 },
      );
    }

    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();

    const { id } = await params;

    const deletedClient = await Client.findByIdAndDelete(id);

    if (!deletedClient) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Client deleted successfully",
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}