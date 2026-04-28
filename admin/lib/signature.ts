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
