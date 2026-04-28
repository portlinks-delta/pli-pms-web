import { getSession } from "@/lib/getSession";
import dbConnect from "@/lib/mongodb";
import TagsModel from "@/models/tags";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};
// update tags
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 }
      );
    }

    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title } = body;

    if (!title || title.trim() === "") {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const existingTag = await TagsModel.findById(id);
    if (!existingTag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    const duplicateTag = await TagsModel.findOne({
      _id: { $ne: id },
      title: { $regex: new RegExp(`^${title}$`, "i") },
    });

    if (duplicateTag) {
      return NextResponse.json(
        { error: "Tag with this title already exists" },
        { status: 409 }
      );
    }

    const updatedTag = await TagsModel.findByIdAndUpdate(
      id,
      { $set: { title, updatedAt: new Date() } },
      { new: true, runValidators: true }
    );

    return NextResponse.json(updatedTag, { status: 200 });
  } catch (error: any) {
    console.error("PUT Error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        { error: "Invalid tag ID format" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update tag", details: error.message },
      { status: 500 }
    );
  }
}
// delete tags
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await dbConnect();

    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 }
      );
    }
    if (session?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    const existingTag = await TagsModel.findById(id);
    if (!existingTag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    await TagsModel.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Tag deleted successfully", id },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("DELETE Error:", error);

    if (error.name === "CastError") {
      return NextResponse.json(
        { error: "Invalid tag ID format" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to delete tag", details: error.message },
      { status: 500 }
    );
  }
}
