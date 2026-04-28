import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import TagsModel from "@/models/tags";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit")) || 6;

    const foundTags = limit
      ? await TagsModel.find().select("title").limit(limit)
      : await TagsModel.find();

    // const foundTags = await TagsModel.find(filter)
    //   .sort({ createdAt: -1 })
    //   .limit(limit);
    return NextResponse.json(foundTags, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 },
      );
    }
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title } = await req.json();
    if (!title) {
      return NextResponse.json(
        { error: "All fields are required!" },
        { status: 400 },
      );
    }

    const foundTags = await TagsModel.findOne({ title });

    if (foundTags) {
      return NextResponse.json(
        { error: "Tag already exists" },
        { status: 500 },
      );
    }

    const newTags = await TagsModel.create({
      title,
    });

    revalidatePath("/news/create");

    if (!newTags) {
      return NextResponse.json(
        { error: "Failed to create tags" },
        { status: 500 },
      );
    }

    return NextResponse.json(newTags, { status: 201 });
  } catch (error: any) {
    NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
