"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackAdClick } from "@/lib/trackAdClick";
import { useAdView } from "@/hooks/useAdView";

export interface PopupAd {
  _id: string;
  text: string;
  description?: string;
  images?: string[];
  cta: string;
  ctaUrl: string;
  isActive: boolean;
  scheduledFor: string | Date | null;
  expiresAt: string | Date | null;
  isPopup: boolean;
  popupDelay: number | null; // Delay in ms between shows
  popupFrequency: number | null; // Total max shows
  priority: number;
}

interface PopupAdComponentProps {
  ads: PopupAd[];
  className?: string;
}

// Default values
const DEFAULT_DELAY = 3000; // 3 seconds
const DEFAULT_FREQUENCY = 3; // 3 times total

function isAdLive(ad: PopupAd): boolean {
  const now = Date.now();
  if (ad.scheduledFor && new Date(ad.scheduledFor).getTime() > now)
    return false;
  if (ad.expiresAt && new Date(ad.expiresAt).getTime() < now) return false;
  return true;
}

const getStorageKey = (adId: string) => `popup-ad-${adId}-count`;

export default function PopupAdComponent({
  ads,
  className,
}: PopupAdComponentProps) {
  const [open, setOpen] = useState(false);
  const [ad, setAd] = useState<PopupAd | null>(null);

  // Use ref to track actual count without re-renders affecting logic
  const shownCountRef = useRef(0);
  const hasStarted = useRef(false);
  const isScheduling = useRef(false);

  // Get highest priority active ad
  const getTargetAd = useCallback((): PopupAd | null => {
    return (
      ads
        ?.filter((a) => a.isActive && a.isPopup && isAdLive(a))
        ?.sort((a, b) => b.priority - a.priority)[0] ?? null
    );
  }, [ads]);

  const getStoredCount = useCallback((adId: string): number => {
    if (typeof window === "undefined") return 0;
    const stored = localStorage.getItem(getStorageKey(adId));
    return stored ? parseInt(stored, 10) : 0;
  }, []);

  // Check if we can still show this ad
  const canShowAd = useCallback(
    (targetAd: PopupAd): boolean => {
      const maxTimes = targetAd.popupFrequency ?? DEFAULT_FREQUENCY;
      const storedCount = getStoredCount(targetAd._id);
      return storedCount < maxTimes;
    },
    [getStoredCount],
  );

  // Schedule next popup show
  const scheduleNextShow = useCallback(
    (targetAd: PopupAd) => {
      if (isScheduling.current) return;
      isScheduling.current = true;

      const delay = targetAd.popupDelay ?? DEFAULT_DELAY;
      const maxTimes = targetAd.popupFrequency ?? DEFAULT_FREQUENCY;

      // Check if already reached limit
      const storedCount = getStoredCount(targetAd._id);
      if (storedCount >= maxTimes) {
        setAd(null);
        isScheduling.current = false;
        return;
      }

      setTimeout(() => {
        isScheduling.current = false;
        // Double check before showing
        if (getStoredCount(targetAd._id) < maxTimes) {
          setAd(targetAd);
          setOpen(true);
        }
      }, delay);
    },
    [getStoredCount],
  );

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const target = getTargetAd();
    if (!target || !canShowAd(target)) return;

    // Store ref to ad for use in handlers
    setAd(target);

    // Initial delay before first show
    const initialDelay = target.popupDelay ?? DEFAULT_DELAY;

    const timer = setTimeout(() => {
      if (canShowAd(target)) {
        setOpen(true);
      }
    }, initialDelay);

    return () => clearTimeout(timer);
  }, [getTargetAd, canShowAd]);

  // Handle when popup closes (either by user action or auto)
  const handleOpenChange = useCallback(
    (isOpen: boolean) => {
      setOpen(isOpen);

      // If closing (not opening)
      if (!isOpen && ad) {
        // Increment the shown count
        const key = getStorageKey(ad._id);
        const currentCount = getStoredCount(ad._id);
        const newCount = currentCount + 1;
        localStorage.setItem(key, newCount.toString());
        shownCountRef.current = newCount;

        const maxTimes = ad.popupFrequency ?? DEFAULT_FREQUENCY;

        // Only schedule next if we haven't reached the limit
        if (newCount < maxTimes) {
          scheduleNextShow(ad);
        } else {
          // Fully exhausted, clear ad
          setAd(null);
        }
      }
    },
    [ad, getStoredCount, scheduleNextShow],
  );

  // Manual close handlers
  const handleClose = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const handleCtaClick = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const ref = useAdView(ad?._id ?? "", ad?.text ?? "");

  if (!ad) return null;

  const imageUrl = ad.images?.[0];
  const hasImage = !!imageUrl;
  const maxTimes = ad.popupFrequency ?? DEFAULT_FREQUENCY;
  const currentStoredCount = getStoredCount(ad._id);
  const remaining = Math.max(0, maxTimes - currentStoredCount - (open ? 1 : 0));

  return (
    <div ref={ref as any}>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className={cn(
            "p-0 overflow-hidden max-w-md gap-0 border bg-background shadow-2xl",
            className,
          )}
        >
          {/* Show counter - top left */}
          <div className="absolute top-3 left-3 z-20">
            <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {currentStoredCount + (open ? 1 : 0)} / {maxTimes}
            </span>
          </div>

          {/* Image Section */}
          {hasImage && (
            <div className="relative w-full h-56 overflow-hidden bg-muted">
              <img
                src={`/api/upload/${imageUrl}`}
                alt={ad.text}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
            </div>
          )}

          {/* Content Section */}
          <div className="p-6 space-y-5 bg-background">
            <DialogHeader className="space-y-2 text-left">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Sponsored
              </span>

              <DialogTitle className="text-xl font-bold leading-tight text-foreground">
                {ad.text}
              </DialogTitle>

              {ad.description && (
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  {ad.description}
                </DialogDescription>
              )}
            </DialogHeader>

            {/* CTA Button */}
            <div className="space-y-3 pt-2">
              <Button
                asChild
                onClick={() => trackAdClick(ad._id, ad.text)}
                className="w-full h-11 text-sm font-semibold shadow-lg hover:shadow-xl 
              transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <a
                  href={ad.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                >
                  {ad.cta}
                </a>
              </Button>

              {/* Dismiss Button */}
              <button
                onClick={handleClose}
                className="w-full py-2 text-xs font-medium text-muted-foreground 
              hover:text-foreground transition-colors duration-200 
              hover:underline underline-offset-4"
              >
                No thanks
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
