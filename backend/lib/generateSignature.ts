import crypto from "crypto";

const SECRET = process.env.SIGNATURE_SECRET!;

export function generateSignature(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}
