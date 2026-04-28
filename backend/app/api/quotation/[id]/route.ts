import { NextResponse } from "next/server";
import Quotation from "@/models/quotation";
import dbConnect from "@/lib/mongodb";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        await dbConnect();
        const { id } = await params;
        const quotation = await Quotation.findById(id).populate("client").populate("lead").populate({ path: "letterheadRef", strictPopulate: false });
        if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
        return NextResponse.json(quotation);
    } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}


export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const quotation = await Quotation.findByIdAndUpdate(id, body, { new: true, runValidators: true });
        if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
        return NextResponse.json(quotation);
    } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        await dbConnect();
        const { id } = await params;
        const quotation = await Quotation.findByIdAndDelete(id);
        if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });
        return NextResponse.json({ message: "Deleted" });
    } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}