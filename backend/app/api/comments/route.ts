import "@/models";
import { getSession } from "@/lib/getSession";
import CommentModel from "@/models/comments";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import mongoose from "mongoose";
import { verifySignature } from "@/lib/verifySignature";
import { ta } from "zod/v4/locales";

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

    const { comment, newsId, userId, targetType } = await req.json();

    if (!comment || !userId || !newsId) {
      return NextResponse.json(
        { error: "All fields are required!" },
        { status: 400 },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(newsId)
    ) {
      return NextResponse.json(
        { error: "Invalid userId or newsId" },
        { status: 400 },
      );
    }

    const payload = { comment, newsId, userId, targetType };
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

    const newComment = await CommentModel.create({
      comment,
      userId,
      newsId,
      targetId: newsId,
      targetType,
    });

    const populatedComment = await CommentModel.findById(
      newComment._id,
    ).populate("userId", "name email");

    if (!populatedComment) {
      return NextResponse.json(
        { error: "Failed to create comment" },
        { status: 500 },
      );
    }

    const formattedComment = {
      _id: populatedComment._id,
      comment: populatedComment.comment,
      createdAt: populatedComment.createdAt.toISOString(),
      updatedAt: populatedComment.updatedAt?.toISOString(),
      userId: {
        _id: populatedComment.userId._id,
        name: populatedComment.userId.name,
        email: populatedComment.userId.email,
      },
      newsId: populatedComment.targetId,
    };

    return NextResponse.json(
      { message: "Comment created!", newComment: formattedComment },
      { status: 200 },
    );
  } catch (error) {
    console.log("Error creating comment:", error);
    console.error("Error details:", JSON.stringify(error, null, 2));
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
