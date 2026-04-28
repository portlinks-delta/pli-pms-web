"use client";

import React, { useEffect, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface SwipeWrapperProps {
  children: React.ReactNode;
  currentBlogId: string;
  currentSlug: string;
}

interface BlogItem {
  _id: string;
  slug: string;
  title: string;
  createdAt: string;
}

const SwipeWrapperBlog = ({
  children,
  currentBlogId,
  currentSlug,
}: SwipeWrapperProps) => {
  const router = useRouter();
  const [adjacentNews, setAdjacentNews] = useState<{
    prev: BlogItem | null;
    next: BlogItem | null;
  }>({ prev: null, next: null });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdjacentBlog = async () => {
      try {
        const response = await fetch(
          `/api/blog/adjacent?currentId=${currentBlogId}`
        );
        if (response.ok) {
          const data = await response.json();
          setAdjacentNews(data);
        }
      } catch (error) {
        console.error("Error fetching adjacent blog:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdjacentBlog();
  }, [currentBlogId]);

  const navigateToNews = (slug: string) => {
    router.push(`/blog/${slug}`);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (adjacentNews.next) {
        navigateToNews(adjacentNews.next.slug);
      } else {
        toast("No next blog available.");
      }
    },
    onSwipedRight: () => {
      if (adjacentNews.prev) {
        navigateToNews(adjacentNews.prev.slug);
      } else {
        toast("No previous blog available.");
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

export default SwipeWrapperBlog;
