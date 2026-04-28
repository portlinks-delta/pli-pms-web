import { publishScheduledNews } from "@/lib/cron";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const header = req.headers.get("Authorization");
  const token = header?.split(" ")[1];

  if (token !== process.env.CRON_JOB_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await publishScheduledNews();
    return NextResponse.json(
      { message: "News published successfully" },
      { status: 200 },
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
