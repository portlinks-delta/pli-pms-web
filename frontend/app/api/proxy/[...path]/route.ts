import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const BACKEND_URL = process.env.BACKEND_URL!;
const SECRET = process.env.SIGNATURE_SECRET!;

function generateSignature(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

async function proxyHandler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path: pathSegments } = await params;
    const path = pathSegments.join("/");
    const backendUrl = `${BACKEND_URL}/api/${path}`;
    const method = req.method;

    let body = "";
    if (method !== "GET") {
      body = await req.text();
    }

    const payload = method + `/api/${path}` + body;
    const signature = generateSignature(payload);

    const response = await fetch(backendUrl, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-signature": signature,
      },
      body: method === "GET" ? undefined : body,
    });

    const data = await response.text();

    return new NextResponse(data, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Proxy Error:", error);
    return NextResponse.json({ message: "Proxy Error" }, { status: 500 });
  }
}

export {
  proxyHandler as GET,
  proxyHandler as POST,
  proxyHandler as PUT,
  proxyHandler as DELETE,
  proxyHandler as PATCH,
};