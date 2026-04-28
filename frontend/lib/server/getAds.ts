export async function getAds(
  targetPage?: string,
  placement?: string,
  limit: number = 5,
) {
  try {
    const baseUrl = process.env.BACKEND_URL || "http://localhost:3001";

    const params = new URLSearchParams();

    if (targetPage) params.set("target", targetPage);
    if (placement) params.set("placement", placement);
    params.set("limit", String(limit));

    const url = `${baseUrl}/api/ads/serve?${params.toString()}`;

    const res = await fetch(url, {
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("Ads fetch failed:", res.status);
      return { ads: [] };
    }

    return await res.json();
  } catch (err) {
    console.error("Ads fetch error:", err);
    return { ads: [] };
  }
}
