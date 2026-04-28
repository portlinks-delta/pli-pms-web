"use client";

import { useState, useEffect } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackAdClick } from "@/lib/trackAdClick";
import { useSession } from "@/providers/SessionProvider";
import { useAdView } from "@/hooks/useAdView";
import { useQueryClient } from "@tanstack/react-query";

interface SidebarAdProps {
  ads?: IAds[];
}

export interface IAds {
  _id: string;
  text: string;
  description?: string;
  images?: string[];
  cta: string;
  ctaUrl: string;
  placement: "sidebar" | "inBetween" | "header" | "footer" | "popup";
  priority: number;
  displayDuration: number | null;
}

export default function SidebarAd({ ads: initialAds = [] }: SidebarAdProps) {
  const [ads, setAds] = useState<IAds[]>(initialAds);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const { session } = useSession();
  const queryClient = useQueryClient();
  const userId = session?.userId;

  // Fetch RANDOM ads on page load
  useEffect(() => {
    async function loadAds() {
      try {
        const res = await fetch(`/api/ads/serve?placement=sidebar&limit=5`);

        const data = await res.json();

        if (data?.ads) {
          // sort by priority if needed
          const sorted = data.ads.sort(
            (a: IAds, b: IAds) => a.priority - b.priority,
          );

          setAds(sorted);
        }
      } catch (err) {
        console.error("Failed to load ads", err);
      }
    }

    if (!initialAds.length) {
      loadAds();
    }
  }, [initialAds.length]);

  const safeIndex = ads.length > 0 ? current % ads.length : 0;
  const ad = ads[safeIndex];

  // Auto rotate ads
  useEffect(() => {
    if (!ads.length || ads.length <= 1 || paused) return;

    const duration = ad?.displayDuration ?? 5000;

    const timer = setTimeout(() => {
      setCurrent((i) => (i + 1) % ads.length);
    }, duration);

    return () => clearTimeout(timer);
  }, [current, ads, paused, ad?.displayDuration]);

  if (!ads.length || !ad) return null;

  const hasMultiple = ads.length > 1;

  const prev = () => setCurrent((i) => (i - 1 + ads.length) % ads.length);
  const next = () => setCurrent((i) => (i + 1) % ads.length);

  const handleAdClick = () =>
    trackAdClick(ad._id, ad.text, userId, queryClient);

  const ref = useAdView(ad?._id ?? "", ad?.text ?? "");
  return (
    <div
      className="flex flex-col gap-2"
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {hasMultiple && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">
            {current + 1} / {ads.length}
          </span>
          <div className="flex gap-1">
            <button onClick={prev} className="p-1 hover:bg-muted">
              <ChevronUp className="w-4 h-4" />
            </button>
            <button onClick={next} className="p-1 hover:bg-muted">
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {hasMultiple && !paused && (
        <div className="h-0.5 w-full bg-muted overflow-hidden rounded-full">
          <div
            key={current}
            className="h-full bg-primary"
            style={{
              animation: `progress ${ad.displayDuration ?? 5000}ms linear forwards`,
            }}
          />
        </div>
      )}

      <style>{`
      @keyframes progress {
        from { width: 0% }
        to { width: 100% }
      }
    `}</style>

      <a
        href={ad.ctaUrl || "#"}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleAdClick}
        className="block border bg-muted hover:shadow-md"
      >
        {ad.images?.[0] ? (
          <>
            <h1 className="text-lg p-2 font-bold">{ad.text}</h1>

            <img
              src={`/api/upload/${ad.images[0]}`}
              alt={ad.text}
              className="w-full h-[600px] object-cover"
            />

            {ad.description && <p className="text-sm p-2">{ad.description}</p>}

            <Button size="sm" className="w-full rounded-none">
              {ad.cta}
            </Button>
          </>
        ) : (
          <div className="p-4 space-y-3">
            <h3 className="font-bold">{ad.text}</h3>

            {ad.description && (
              <p className="text-xs text-muted-foreground">{ad.description}</p>
            )}

            <Button size="sm" className="w-full rounded-none">
              {ad.cta}
            </Button>
          </div>
        )}
      </a>
    </div>
  );
}
