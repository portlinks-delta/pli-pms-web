// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";
// import { generateSignature } from "./lib/generateSignature";

// export async function proxy(req: NextRequest) {
//   console.log("ENTERED MIDDLEWARE!!");
//   if (!req.nextUrl.pathname.startsWith("/api")) {
//     return NextResponse.next();
//   }

//   // get signature from header
//   const signature = "";
//   //   const signature = req.headers.get("x-signature");

//   if (!signature) {
//     return NextResponse.json({ error: "Missing signature" }, { status: 400 });
//   }

//   let body = {};

//   try {
//     if (req.method !== "GET") {
//       body = await req.clone().json();
//     }
//   } catch (error) {
//     console.log("Failed to parse body as JSON", error);
//   }

//   // rest...
//   const payloadString =
//     req.method + req.nextUrl.pathname + JSON.stringify(body);

//   const serverSignature = generateSignature(payloadString);

//   if (serverSignature !== signature) {
//     return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/api/:path*"],
// };


import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
    const response = NextResponse.next();

    // Add CORS headers
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    response.headers.set(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version"
    );
    response.headers.set("Access-Control-Allow-Credentials", "true");

    // Handle preflight requests
    if (request.method === "OPTIONS") {
        return new NextResponse(null, {
            status: 200,
            headers: response.headers,
        });
    }

    return response;
}

export const config = {
    matcher: "/api/:path*",
};
