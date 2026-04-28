import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Location from "@/models/location";

export async function GET() {
  await dbConnect();
  try {
    const locations = await Location.find({}).sort({ locationName: 1 });
    return NextResponse.json(locations);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch locations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await dbConnect();
  try {
    const body = await request.json();
    const location = await Location.create(body);
    return NextResponse.json(location, { status: 201 });
  } catch (error: any) {
    if (error.code === 11000) {
      return NextResponse.json({ error: "Location already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
