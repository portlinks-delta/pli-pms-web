import { generateSignature } from "@/lib/signature";

export async function saveLoginLogs({ email, ip, success, reason, date }: any) {
  const payload = { email, ip, success, reason, date };
  const signature = generateSignature(payload);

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
