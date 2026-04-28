import { BetaAnalyticsDataClient } from "@google-analytics/data";

export const analyticsDataClient = new BetaAnalyticsDataClient({
  credentials: {
    projectId: process.env.GA_CLIENT_ID,
    client_email: process.env.GA_CLIENT_EMAIL,
    private_key: process.env.GA_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
});
