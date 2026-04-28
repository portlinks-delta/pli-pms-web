import { NextResponse } from "next/server";
import Ticket from "@/models/ticket";
import dbConnect from "@/lib/mongodb";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const id = (await context.params).id;
    const ticket = await Ticket.findById(id)
      .populate("clientReference", "companyName clientName")
      .populate("projectId", "projectName");

    if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(ticket);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const id = (await context.params).id;
    const data = await request.json();

    const ticket = await Ticket.findByIdAndUpdate(id, data, { new: true });
    if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json(ticket);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const id = (await context.params).id;

    const ticket = await Ticket.findByIdAndDelete(id);
    if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
