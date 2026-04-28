// "use server";

// import crypto from "crypto";
// const SECRET = process.env.SIGNATURE_SECRET!;

// export async function generateSignature(payload: Record<string, any>) {
//   try {
//     const { token, ...rest } = payload;
//     const payloadString = JSON.stringify(rest);

//     const signature = crypto
//       .createHmac("sha256", SECRET)
//       .update(payloadString)
//       .digest("hex");

//     if (!signature) {
//       throw new Error("Failed to generate signature");
//     }

//     console.log("Generated Signature:", signature);
//     return {
//       signature,
//       payloadString,
//     };
//   } catch (error) {
//     console.error("Signature Generation Error:", error);
//     return null;
//   }
// }

// lib/signature.ts (NO "use server"!)

// import crypto from "crypto";

// const SECRET = process.env.NEXT_PUBLIC_SIGNATURE_SECRET!;

// export function generateSignature(payload: Record<string, any>): string {
//   const { token, ...dataToSign } = payload;
//   const payloadString = JSON.stringify(dataToSign);

//   return crypto
//     .createHmac("sha256", SECRET)
//     .update(payloadString)
//     .digest("hex"); // ✅ Works in Next.js browser!
// }

import CryptoJS from "crypto-js";

const SECRET = process.env.NEXT_PUBLIC_SIGNATURE_SECRET!;

// Return object type, not string
function normalize(obj: any): any {
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(normalize);
  return Object.keys(obj)
    .sort()
    .reduce((acc: any, key) => {
      if (obj[key] !== undefined) {
        acc[key] = normalize(obj[key]);
      }
      return acc;
    }, {});
}

export function generateSignature(payload: Record<string, any>): {
  signature: string;
} {
  const { token, ...dataToSign } = payload;

  const normalizedPayload = normalize(dataToSign);

  const signature = CryptoJS.HmacSHA256(
    JSON.stringify(normalizedPayload),
    SECRET,
  ).toString();

  return {
    signature,
  };
}
