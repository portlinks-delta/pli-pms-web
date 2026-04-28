"use client";

import React, { useEffect, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface SwipeWrapperProps {
  children: React.ReactNode;
  currentSlug: string;
}

interface NewsItem {
  _id: string;
  slug: string;
  title: string;
  createdAt: string;
}

const SwipeWrapper = ({ children, currentSlug }: SwipeWrapperProps) => {
  const router = useRouter();
  const [adjacentNews, setAdjacentNews] = useState<{
    prev: NewsItem | null;
    next: NewsItem | null;
  }>({ prev: null, next: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdjacentNews = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/news/adjacent?currentSlug=${currentSlug}`,
        );

        if (response.ok) {
          const data = await response.json();
          setAdjacentNews(data);
        } else {
          console.error("Failed to fetch adjacent news:", response.status);
          const errorData = await response.json();
          console.error("Error details:", errorData);
        }
      } catch (error) {
        console.error("Error fetching adjacent news:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (currentSlug) {
      fetchAdjacentNews();
    }
  }, [currentSlug]);

  const navigateToNews = (slug: string) => {
    router.push(`/news/${slug}`);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (adjacentNews.next) {
        navigateToNews(adjacentNews.next.slug);
      } else {
        toast.info("No next news article available.");
      }
    },
    onSwipedRight: () => {
      if (adjacentNews.prev) {
        navigateToNews(adjacentNews.prev.slug);
      } else {
        toast.info("No previous news article available.");
      }
    },
    trackMouse: true,
    trackTouch: true,
    preventScrollOnSwipe: false,
    delta: 50,
  });

  console.log("SwipeWrapper render:", {
    currentSlug,
    isLoading,
    hasNext: !!adjacentNews.next,
    hasPrev: !!adjacentNews.prev,
  });

  return (
    <div {...handlers} className="relative min-h-screen">
      {children}

      {/* Always show the navigation bar when not loading */}
      {!isLoading && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center gap-3 backdrop-blur-md bg-background/90 border border-border rounded-full px-6 py-3 shadow-2xl">
          <Button
            size="icon"
            aria-label="Previous news article"
            disabled={!adjacentNews.prev}
            onClick={(e) => {
              e.preventDefault();
              if (adjacentNews.prev) {
                navigateToNews(adjacentNews.prev.slug);
              }
            }}
            variant="outline"
            className="rounded-full disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <span className="text-sm font-medium whitespace-nowrap px-2">
            Swipe to navigate
          </span>

          <Button
            size="icon"
            aria-label="Next news article"
            disabled={!adjacentNews.next}
            onClick={(e) => {
              e.preventDefault();
              if (adjacentNews.next) {
                navigateToNews(adjacentNews.next.slug);
              }
            }}
            variant="outline"
            className="rounded-full disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Loading indicator */}
      {isLoading && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 backdrop-blur-md bg-background/90 border border-border rounded-full px-6 py-3 shadow-2xl">
          <span className="text-sm font-medium">Loading navigation...</span>
        </div>
      )}
    </div>
  );
};

export default SwipeWrapper;
