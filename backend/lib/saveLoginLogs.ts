import loginlogs from "@/models/loginlogs";
export async function saveLoginLogs({ email, ip, success, reason, date }: any) {
  try {
    await loginlogs.create({
      email,
      ip,
      success,
      reason,
      date,
    });
  } catch (error) {
    console.error("Failed to save login logs:", error);
  }
}
