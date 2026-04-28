import dbConnect from "@/lib/mongodb";
import role from "@/models/role";
import user from "@/models/user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "100");
  const skip = (page - 1) * limit;

  const [roles, total] = await Promise.all([
    role.find({ isActive: true }) // optional: only active roles
      .skip(skip)
      .limit(limit)
      .lean(),
    role.countDocuments({ isActive: true }),
  ]);

  return NextResponse.json({
    roles,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await dbConnect();

    const data: unknown = await request.json();

    if (
      !data ||
      typeof data !== "object" ||
      !("roleName" in data) ||
      typeof (data as Record<string, unknown>).roleName !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const { roleName } = data as { roleName: string };

    const existing = await role.findOne({ roleName });
    if (existing) {
      return NextResponse.json(
        { error: "Role name already exists" },
        { status: 400 },
      );
    }

    const newRole = new role(data);
    await newRole.save();

    return NextResponse.json(newRole, { status: 201 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
