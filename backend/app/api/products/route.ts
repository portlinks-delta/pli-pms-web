import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Product from "@/models/product";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const query: any = {};

    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [
        { type: regex },
        { subType: regex },
        { subSubType: regex },
        { description: regex },
        { productId: regex },
      ];
    }

    // Fetch real data from MongoDB
    const products = await Product.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ products });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const data = await request.json();

    // Mapping Frontend PascalCase to Backend lowercase
    const payload = {
      type: data.Type,
      subType: data.SubType || "",
      subSubType: data.SubSubType || "",
      description: data.Description,
      isActive: data.IsActive ?? true,
      // Generating a simple Product ID if not provided
      productId: `PRD-${Date.now().toString().slice(-6)}`,
    };

    const newProduct = new Product(payload);
    await newProduct.save();

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
