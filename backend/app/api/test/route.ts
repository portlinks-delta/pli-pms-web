import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    message: "Backend API working!",
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  return NextResponse.json({
    message: "POST received",
    receivedData: body,
  });
}
