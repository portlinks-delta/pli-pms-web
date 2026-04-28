import { NextResponse } from "next/server";

export async function GET() {
  try {
    // const homePage = await home.find({});
    return NextResponse.json({ message: "Hello, Next.js!" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
