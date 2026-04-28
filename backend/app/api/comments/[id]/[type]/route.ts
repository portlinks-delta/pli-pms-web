import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import CommentModel from "@/models/comments";

export async function GET(
  _req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      id: string;
      type: string;
    }>;
  },
) {
  const { id, type } = await params;

  try {
    await dbConnect();

    const comments = await CommentModel.find({
      targetId: id,
      targetType: type,
    })
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ comments }, { status: 200 });
  } catch (error) {
    console.error("Error fetching comments:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch comments",
      },
      { status: 500 },
    );
  }
}
