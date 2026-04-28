import dbConnect from "@/lib/mongodb";
import role from "@/models/role";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { roleName, roleDescription, isActive, permissions } = body;

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        { error: "permissions must be an array" },
        { status: 400 },
      );
    }

    await dbConnect();
    await role.findByIdAndUpdate(id, {
      roleName,
      roleDescription,
      isActive,
      permissions,
    });

    // Replace this block with your DB call, e.g.:
    // await db.collection("roles").updateOne(
    //   { _id: new ObjectId(id) },
    //   { $set: { permissions } }
    // );

    console.log(`Updating role ${id} with permissions:`, permissions);

    return NextResponse.json(
      { message: "Role updated successfully", id, permissions },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await dbConnect();
    await role.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Role deleted successfully", id },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
