import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/product";

export const dynamic = "force-dynamic";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;

    const data = await request.json();

    const payload = {
      ...data,
      subType: data.subType || "",
      subSubType: data.subSubType || "",
    };

    if (payload.type) {
      const existing = await Product.findOne({
        type: payload.type,
        subType: payload.subType,
        subSubType: payload.subSubType,
        _id: { $ne: id },
      });

      if (existing) {
        return NextResponse.json(
          {
            error: "A product with this hierarchical path already exists.",
          },
          { status: 400 },
        );
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updatedProduct);
  } catch (error: any) {
    console.error("API ID Error:", error);

    let message = "An internal update error occurred.";

    if (error.name === "ValidationError") {
      message = "Validation Failed: Detailed mapping data is incomplete.";
    } else if (error.code === 11000) {
      message = "A product with this hierarchical path already exists.";
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
