export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NewsComponent } from "@/components/News";
import SubscribeNewsletter from "@/components/NewsLetter";
import { getAds } from "@/lib/server/getAds";
import SidebarAd from "@/components/ads/SidebarAd";

export default async function News() {
  const { ads, nextSkip } = await getAds("news", "sidebar");

  return (
    <div>
      <div className="">
        <div className="">
          <NewsComponent />
        </div>
      </div>
      <div className="relative">
        <SubscribeNewsletter /> {/* ← moved outside the flex container */}
      </div>
    </div>
  );
}
