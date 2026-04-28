// app/api/users/[id]/route.ts
import dbConnect from "@/lib/mongodb";
import user from "@/models/user";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    // Build a clean update object — only include fields that are present and valid
    const updateData: Record<string, any> = {};

    if (body.name !== undefined) updateData.name = body.name;
    if (body.email !== undefined) updateData.email = body.email;
    if (body.phone !== undefined) updateData.phone = body.phone;

    // Strict role validation: must be a valid 24-char hex ObjectId string
    if (
      body.role &&
      typeof body.role === "string" &&
      body.role.length === 24 &&
      /^[0-9a-fA-F]{24}$/.test(body.role) &&
      mongoose.Types.ObjectId.isValid(body.role)
    ) {
      updateData.role = new mongoose.Types.ObjectId(body.role);
    }

    const updatedUser = await user
      .findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      })
      .populate("role")
      .select("-password -refreshToken -refreshTokenExpiresAt");

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(updatedUser);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "An error occurred" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const deletedUser = await user.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "An error occurred" },
      { status: 500 }
    );
  }
}