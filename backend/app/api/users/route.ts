// app/api/users/route.ts
import dbConnect from "@/lib/mongodb";
import user from "@/models/user";
import Role from "@/models/role";
import { NextResponse } from "next/server";
import role from "@/models/role";

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const roleName = searchParams.get("role");
    const permission = searchParams.get("permission") || "";

    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    if (roleName) {
      const roleDoc = await role.findOne({ roleName });
      if (roleDoc) query.role = roleDoc._id;
    }

    if (permission) {
      const matchingRoles = await Role.find({ permissions: permission }).select("_id");
      const roleIds = matchingRoles.map((r) => r._id.toString());

      if (query.role) {
        // If roleId is already set, check if it matches the permission filter
        if (!roleIds.includes(query.role)) {
          // No intersection, return empty result
          return NextResponse.json({ users: [], totalItems: 0 });
        }
        // Otherwise keep the existing role filter (it's already valid)
      } else {
        query.role = { $in: roleIds };
      }
    }

    const totalItems = await user.countDocuments(query);
    const users = await user
      .find(query)
      .populate("role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-password -refreshToken -refreshTokenExpiresAt");

    return NextResponse.json({
      users,
      totalItems,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "An error occurred",
      },
      { status: 500 }
    );
  }
}