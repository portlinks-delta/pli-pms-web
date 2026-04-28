import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LetterheadConfig from "@/models/letterheadConfig";
import { getSession } from "@/lib/getSession";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    const config = await LetterheadConfig.findById(id);
    if (!config) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    Object.assign(config, body);
    await config.save();

    return NextResponse.json({ config }, { status: 200 });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;

    const config = await LetterheadConfig.findByIdAndDelete(id);
    if (!config) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    if (config.isDefault) {
      const nextRecent = await LetterheadConfig.findOne().sort({ createdAt: -1 });
      if (nextRecent) {
        nextRecent.isDefault = true;
        await nextRecent.save();
      }
    }

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}