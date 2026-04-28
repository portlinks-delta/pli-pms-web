import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import { verifySignature } from "@/lib/verifySignature";
import contact from "@/models/contact";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const newContact = await contact.create(body);
    const payload = {
      body,
    };

    const signature = req.headers.get("x-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature header" },
        { status: 400 },
      );
    }
    const isValidSignature = verifySignature(payload, signature);

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    if (!newContact) {
      return NextResponse.json({ error: "Failed to save contact!" });
    }
    return NextResponse.json(newContact, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();
    const session = await getSession();
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized!" }, { status: 401 });
    }
    const foundContact = await contact.find().sort({ createdAt: -1 });
    return NextResponse.json({ foundContact }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await dbConnect();
    const session = await getSession();
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized!" }, { status: 401 });
    }
    const { id } = await req.json();
    const deletedContact = await contact.findByIdAndDelete(id);
    if (!deletedContact) {
      return NextResponse.json(
        { error: "Contact not found!" },
        { status: 404 },
      );
    }
    return NextResponse.json(deletedContact, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
