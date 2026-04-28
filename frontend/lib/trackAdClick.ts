import { QueryClient } from "@tanstack/react-query";

export async function trackAdClick(
  adId: string,
  adName: string,
  userId?: string,
  queryClient?: QueryClient,
) {
  await fetch("/api/ads/click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ adId, adName, userId }),
  });

  queryClient?.invalidateQueries({ queryKey: ["ads-list"] });
}
