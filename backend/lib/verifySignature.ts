import crypto from "crypto";
const SECRET = process.env.SIGNATURE_SECRET!;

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

export function verifySignature(
  payload: Record<string, any>,
  signature: string,
) {
  const normalizedPayload = normalize(payload);
  const payloadString = JSON.stringify(normalizedPayload);

  const SERVER_SIGNATURE = crypto
    .createHmac("sha256", SECRET)
    .update(payloadString)
    .digest("hex");


  try {
    const result = crypto.timingSafeEqual(
      Buffer.from(SERVER_SIGNATURE),
      Buffer.from(signature),
    );

    return result;
  } catch (error) {
    return false;
  }
}
