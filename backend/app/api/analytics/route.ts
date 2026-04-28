import { NextResponse } from "next/server";
import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { getSession } from "@/lib/getSession";

export const runtime = "nodejs";

// simple in-memory cache
let cache: any = null;
let lastFetch = 0;
const CACHE_TIME = 1000 * 60 * 5; // 5 minutes

export async function GET() {
  try {
    const session = await getSession();
    if (!session || (session.role !== "admin" && session.role !== "superadmin")) {
      return NextResponse.json(
        { error: "Please login to continue!" },
        { status: 401 },
      );
    }

    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
      throw new Error("GOOGLE_APPLICATION_CREDENTIALS_JSON is missing");
    }

    let credentials;
    try {
      credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
    } catch (e) {
      throw new Error("Invalid GOOGLE_APPLICATION_CREDENTIALS_JSON format");
    }

    const client = new BetaAnalyticsDataClient({
      credentials,
    });

    const now = Date.now();

    if (cache && now - lastFetch < CACHE_TIME) {
      return NextResponse.json(cache);
    }

    const property = `properties/${process.env.GA_PROPERTY_ID}`;

    const [overviewRes] = await client.runReport({
      property,
      dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
      metrics: [
        { name: "totalUsers" },
        { name: "sessions" },
        { name: "screenPageViews" },
        { name: "newUsers" },
      ],
    });

    const overviewValues = overviewRes.rows?.[0]?.metricValues ?? [];

    const overview = {
      totalUsers: Number(overviewValues[0]?.value || 0),
      sessions: Number(overviewValues[1]?.value || 0),
      pageViews: Number(overviewValues[2]?.value || 0),
      newUsers: Number(overviewValues[3]?.value || 0),
    };

    const [pagesRes] = await client.runReport({
      property,
      dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 5,
    });

    const topPages =
      pagesRes.rows?.map((row) => ({
        page: row.dimensionValues?.[0]?.value,
        views: Number(row.metricValues?.[0]?.value || 0),
      })) ?? [];

    const [cityRes] = await client.runReport({
      property,
      dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
      dimensions: [{ name: "city" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
      limit: 5,
    });

    const cities =
      cityRes.rows
        ?.filter((r) => r.dimensionValues?.[0]?.value !== "(not set)")
        .map((row) => ({
          city: row.dimensionValues?.[0]?.value,
          users: Number(row.metricValues?.[0]?.value || 0),
        })) ?? [];

    const [deviceRes] = await client.runReport({
      property,
      dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
      dimensions: [{ name: "deviceCategory" }],
      metrics: [{ name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
    });

    const devices =
      deviceRes.rows?.map((row) => ({
        device: row.dimensionValues?.[0]?.value,
        users: Number(row.metricValues?.[0]?.value || 0),
      })) ?? [];

    const response = {
      overview,
      topPages,
      cities,
      devices,
    };

    cache = response;
    lastFetch = now;

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Analytics Error:", error);
    return NextResponse.json({ 
      error: "Internal Server Error", 
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined 
    }, { status: 500 });
  }
}
