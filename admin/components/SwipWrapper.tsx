"use client";

import React, { useEffect, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface SwipeWrapperProps {
  children: React.ReactNode;
  currentNewsId?: string;
  currentBlogId?: string;
  currentSlug: string;
}

interface NewsItem {
  _id: string;
  slug: string;
  title: string;
  createdAt: string;
}

const SwipeWrapper = ({
  children,
  currentNewsId,
  currentSlug,
}: SwipeWrapperProps) => {
  const router = useRouter();
  const [adjacentNews, setAdjacentNews] = useState<{
    prev: NewsItem | null;
    next: NewsItem | null;
  }>({ prev: null, next: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdjacentNews = async () => {
      try {
        const response = await fetch(
          `/api/news/adjacent?currentId=${currentNewsId}`,
        );
        if (response.ok) {
          const data = await response.json();
          setAdjacentNews(data);
        }
      } catch (error) {
        console.error("Error fetching adjacent news:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdjacentNews();
  }, [currentNewsId]);

  const navigateToNews = (slug: string) => {
    router.push(`/news/${slug}`);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (adjacentNews.next) {
        navigateToNews(adjacentNews.next.slug);
      } else {
        toast("No next news article available.");
      }
    },
    onSwipedRight: () => {
      if (adjacentNews.prev) {
        navigateToNews(adjacentNews.prev.slug);
      } else {
        toast("No previous news article available.");
      }
    },
    trackMouse: true,
    trackTouch: true,
    preventScrollOnSwipe: false,
    delta: 50,
  });

  return (
    <div {...handlers} className="relative">
      {children}
      {!isLoading && (adjacentNews.prev || adjacentNews.next) && (
        <div className="fixed flex  items-center justify-center gap-5 bottom-8 left-1/2 -translate-x-1/2 z-10 backdrop-blur-sm border rounded-full px-4 py-2 shadow-lg text-sm hover:opacity-100 transition-opacity">
          {adjacentNews.prev && (
            <Button
              size={"icon"}
              aria-label="Previous news article"
              disabled={!adjacentNews.prev}
              onClick={() => {
                navigateToNews(adjacentNews.prev!.slug);
              }}
              variant={"outline"}
              className="flex items-center gap-2"
            >
              <ChevronLeft
                onClick={() => {
                  navigateToNews(adjacentNews.prev!.slug);
                }}
                size={24}
                className="w-4 h-4"
              />
            </Button>
          )}
          Swipe to navigate
          {adjacentNews.next && (
            <Button
              size={"icon"}
              disabled={!adjacentNews.next}
              aria-label="Next news article"
              onClick={() => {
                navigateToNews(adjacentNews.next!.slug);
              }}
              variant={"outline"}
              className="flex items-center gap-2"
            >
              <ChevronRight size={24} className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default SwipeWrapper;
