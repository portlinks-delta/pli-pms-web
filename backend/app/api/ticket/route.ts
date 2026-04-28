import { NextResponse } from "next/server";
import Ticket from "@/models/ticket";
import Project from "@/models/project";
import Client from "@/models/client";
import dbConnect from "@/lib/mongodb";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let query: any = {};
    if (status && status !== "All") {
      query.status = status;
    }

    const tickets = await Ticket.find(query)
      .populate("clientReference", "companyName clientName")
      .populate("projectId", "projectName")
      .sort({ createdAt: -1 });

    const counts = {
      OPEN: await Ticket.countDocuments({ status: "Open" }),
      IN_PROGRESS: await Ticket.countDocuments({ status: "InProgress" }),
      CLOSED: await Ticket.countDocuments({ status: "Closed" }),
    };

    return NextResponse.json({ tickets, counts });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const data = await request.json();

    const lastTicket = await Ticket.findOne().sort({ createdAt: -1 });
    let nextNum = 1;
    if (lastTicket && lastTicket.ticketNumber && lastTicket.ticketNumber.startsWith("TKT-")) {
      const match = lastTicket.ticketNumber.match(/TKT-(\d+)/);
      if (match) nextNum = parseInt(match[1], 10) + 1;
    }
    const ticketNumber = `TKT-${nextNum.toString().padStart(4, "0")}`;

    const newTicket = new Ticket({
      ...data,
      ticketNumber,
    });

    await newTicket.save();
    return NextResponse.json(newTicket, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
