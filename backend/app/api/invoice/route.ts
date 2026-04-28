import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Invoice from "@/models/invoice";
import Project from "@/models/project";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("invoiceStatus"); // "Pending" | "Created" | null
    const projectIdFilter = searchParams.get("projectId"); // optional: filter by specific project

    // Fetch all invoices populated
    const invoiceQuery = projectIdFilter ? { project: projectIdFilter } : {};
    const allInvoices = await Invoice.find(invoiceQuery)
      .populate({
        path: "project",
        populate: { path: "client" },
      })
      .populate("client")
      .sort({ createdAt: -1 });

    // Fetch invoiceable projects: phase includes Deliver or Go-Live
    const projectQuery = projectIdFilter ? { _id: projectIdFilter } : {};
    const allProjects = await Project.find(projectQuery)
      .populate("client")
      .sort({ createdAt: -1 });

    const invoiceableProjects = projectIdFilter
      ? allProjects // If filtering by projectId, include it regardless of phase
      : allProjects.filter((p: any) => {
          const phase = (p.startDetails?.phase || "").toLowerCase();
          return (
            phase.includes("deliver") ||
            phase.includes("go-live") ||
            phase.includes("golive")
          );
        });

    // Map invoices by projectId for quick lookup
    const invoiceByProjectId: Record<string, any> = {};
    allInvoices.forEach((inv: any) => {
      if (inv.project?._id) {
        invoiceByProjectId[inv.project._id.toString()] = inv;
      }
    });

    // Build table rows: eligible projects joined with their invoice (if any)
    const rows = invoiceableProjects.map((p: any) => {
      const invoice = invoiceByProjectId[p._id.toString()] || null;
      return {
        _id: p._id,
        projectName: p.projectName,
        client: p.client,
        phase: p.startDetails?.phase || "—",
        amount: (p.startDetails?.costing || 0) - (p.startDetails?.advancePayment || 0),
        totalCosting: p.startDetails?.costing || 0,
        advancePaid: p.startDetails?.advancePayment || 0,
        invoice: invoice
          ? {
              _id: invoice._id,
              invoiceNumber: invoice.invoiceNumber,
              invoiceStatus: invoice.invoiceStatus,
              invoiceDate: invoice.invoiceDate,
              dueDate: invoice.dueDate,
              amount: invoice.amount,
              totalCosting: invoice.totalCosting,
              advancePaid: invoice.advancePaid,
              gstPercent: invoice.gstPercent,
              totalAmount: invoice.totalAmount,
              notes: invoice.notes,
            }
          : null,
        billingStatus: p.externalServices?.[0]?.billingStatus || "Working On",
      };
    });

    // Apply status filter on rows
    const filteredRows =
      statusFilter && statusFilter !== "All"
        ? statusFilter === "Pending"
          ? rows.filter((r: any) => !r.invoice)
          : rows.filter(
              (r: any) => r.invoice?.invoiceStatus === statusFilter
            )
        : rows;

    // Stats
    const stats = {
      totalProjects: rows.length,
      pending: rows.filter((r: any) => !r.invoice).length,
      created: rows.filter((r: any) => r.invoice !== null).length,
    };

    return NextResponse.json({ rows: filteredRows, stats }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { projectId, clientId, invoiceDate, dueDate, amount, totalCosting, advancePaid, gstPercent, notes } = body;

    if (!projectId || !clientId || !amount) {
      return NextResponse.json(
        { error: "projectId, clientId and amount are required" },
        { status: 400 }
      );
    }

    // Prevent duplicate invoice for the same project
    const existing = await Invoice.findOne({ project: projectId });
    if (existing) {
      return NextResponse.json(
        { error: "Invoice already exists for this project" },
        { status: 409 }
      );
    }

    const gst = gstPercent ?? 18;
    const total = Math.round(Number(amount) * (1 + gst / 100));

    const invoice = new Invoice({
      project: projectId,
      client: clientId,
      invoiceStatus: "Created",
      invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
      dueDate: dueDate ? new Date(dueDate) : undefined,
      amount: Number(amount),
      totalCosting: Number(totalCosting || 0),
      advancePaid: Number(advancePaid || 0),
      gstPercent: gst,
      totalAmount: total,
      notes: notes || "",
    });

    await invoice.save();

    // Update project billing status to "Invoice Generated"
    await Project.findByIdAndUpdate(projectId, {
      $set: { "externalServices.0.billingStatus": "Invoice Generated" }
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
