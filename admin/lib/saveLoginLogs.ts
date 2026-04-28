import { generateSignature } from "@/lib/signature";

export async function saveLoginLogs({ email, ip, success, reason, date }: any) {
  const signature = generateSignature({
    email,
    ip,
    success,
    reason,
    date,
  });
  await fetch("/api/monitor-activity", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "x-signature": signature?.signature || "",
    },
    body: JSON.stringify({ email, ip, success, reason, date }),
  });
}
