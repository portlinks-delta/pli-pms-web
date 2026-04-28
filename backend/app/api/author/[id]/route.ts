import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Author from "@/models/author";
import { getSession } from "@/lib/getSession";
import AuthorModel from "@/models/author";

interface AuthorDoc {
  _id: any;
  name: string;
  about: string;
  image: string;
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const session = await getSession();
  const { id } = await params;

  if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const updated = await Author.findByIdAndUpdate(
    id,
    {
      authorUsername: body.username,
      name: body.name,
      about: body.about,
      image: body.image,
    },
    {
      new: true,
    },
  );
  if (!updated) {
    return NextResponse.json({ error: "Author not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await dbConnect();
  const { id } = await params;
  const session = await getSession();

  if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const deleted = await Author.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Author not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Author deleted" });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const decodedName = decodeURIComponent(id.replace(/-/g, " "));
  try {
    await dbConnect();
    const authors = (await AuthorModel.findOne({
      name: { $regex: new RegExp(`^${decodedName}$`, "i") },
    })
      .lean()
      .exec()) as AuthorDoc | null;

    if (!authors) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }

    return NextResponse.json(authors);
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
