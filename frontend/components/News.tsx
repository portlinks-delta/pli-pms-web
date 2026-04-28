"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Calendar,
  X,
  Tag,
  TrendingUp,
  List,
  FileText,
  Play,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { PlainNews } from "@/types";
import { Skeleton } from "./ui/skeleton";
import Image from "next/image";
import { DatePicker } from "./DatePicker";
import OptimizedImage from "./OptimisedImage";
import { newsVideos } from "@/constants";

export const NewsComponent = () => {
  const router = useRouter();
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp?.get("q") ?? "");
  const [currentPage, setCurrentPage] = useState(1);

  const selectedTopic = sp?.get("topic") ?? "";

  const [date, setDate] = useState<Date | undefined>(() => {
    const dateParam = sp?.get("date");
    return dateParam ? new Date(dateParam) : undefined;
  });

  useEffect(() => {
    const dateParam = sp?.get("date");
    if (dateParam) {
      setDate(new Date(dateParam));
    } else {
      setDate(undefined);
    }
  }, [sp]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTopic, sp?.get("date")]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(sp ?? "");
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    setCurrentPage(1);
    router.replace(`/news?${params.toString()}`);
  };

  const onDateChange = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    const params = new URLSearchParams(sp ?? "");

    if (selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      params.set("date", `${year}-${month}-${day}`);
    } else {
      params.delete("date");
    }

    setCurrentPage(1);
    router.replace(`/news?${params.toString()}`);
  };

  const selectedDate = sp?.get("date");

  const { data, isLoading, error } = useQuery({
    queryKey: ["news", currentPage, selectedDate, selectedTopic],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      if (selectedDate) params.set("date", selectedDate);
      if (selectedTopic) params.set("topic", selectedTopic);
      if (query.trim()) params.set("q", query.trim());

      const res = await fetch(`/api/news?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const { data: tagsData, isLoading: tagsLoading } = useQuery({
    queryKey: ["home-tags"],
    queryFn: async () => {
      const res = await fetch(`/api/news/tags?limit=6`);
      if (!res.ok) {
        throw new Error("Failed to fetch tags");
      }
      const data = await res.json();
      return data;
    },
  });

  const onTagClick = (tag: string) => {
    const params = new URLSearchParams(sp ?? "");
    if (selectedTopic === tag) {
      params.delete("topic");
    } else {
      params.set("topic", tag);
    }
    setCurrentPage(1);
    router.replace(`/news?${params.toString()}`);
  };

  const onAllClick = () => {
    const params = new URLSearchParams(sp ?? "");
    params.delete("topic");
    setCurrentPage(1);
    router.replace(`/news?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setCurrentPage(1);
    setQuery("");
    router.replace("/news");
  };

  const allNews: PlainNews[] = data?.foundNews ?? [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <NewsCardSkeleton />
          <NewsCardSkeleton />
          <NewsCardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <div className="text-center py-12 bg-destructive/10 rounded-lg border border-destructive/20">
          <p className="text-destructive font-medium">
            Failed to load news. {error.message}
          </p>
        </div>
      </div>
    );
  }

  const hasActiveFilters = selectedTopic || selectedDate || query;

  return (
    <div className="">
      <section className="relative py-20 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden">
        <div className="relative w-full px-4 sm:px-6 lg:px-12 text-center">
          <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg">
            <FileText className="w-4 h-4 mr-2 animate-pulse" />
            Latest News & Updates
          </div>

          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            News & <span className="text-cyan-300">Insights</span>
          </h1>

          <p className="text-lg text-gray-100 max-w-3xl mx-auto">
            Stay updated with the latest news, partnerships, technological
            advances, and company milestones from PORTLINKS INDIA.
          </p>
        </div>
      </section>
      {/* Tags */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 w-full py-12 items-center justify-center gap-3 mb-8">
        <Badge
          onClick={onAllClick}
          variant={!selectedTopic ? "default" : "secondary"}
          className={`px-4 py-2.5 border border-border hover:scale-105 cursor-pointer rounded-lg w-full text-sm font-medium transition-all duration-200 ${
            !selectedTopic
              ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
              : "hover:bg-muted hover:border-primary/30"
          }`}
        >
          <List className="w-3.5 h-3.5 mr-1.5" />
          All
        </Badge>

        {tagsLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <Badge
                key={`skeleton-${i}`}
                variant="secondary"
                className="px-4 py-2.5 border border-border rounded-lg w-full h-10"
              >
                <Skeleton className="h-4 w-full" />
              </Badge>
            ))}
          </>
        ) : (
          tagsData &&
          tagsData.map(({ title, idx }: { title: string; idx: number }) => (
            <Badge
              onClick={() => onTagClick(title)}
              key={title + idx}
              variant={selectedTopic === title ? "default" : "secondary"}
              className={`px-4 py-2.5 border border-border hover:scale-105 cursor-pointer rounded-lg w-full text-sm font-medium transition-all duration-200 ${
                selectedTopic === title
                  ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                  : "hover:bg-muted hover:border-primary/30"
              }`}
            >
              {title}
            </Badge>
          ))
        )}
      </div>

      {/* Search & Filter */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 w-full">
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <Input
            placeholder="Search articles…"
            value={query}
            className="max-w-md"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSearch(e);
            }}
          />
          <Button type="button" onClick={onSearch}>
            Search
          </Button>
        </div>
        <div className="flex justify-center items-center gap-2">
          <DatePicker date={date} setDate={onDateChange} />
        </div>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center gap-2 p-4 bg-muted/50 rounded-lg border">
          <span className="text-sm font-medium text-muted-foreground">
            Active filters:
          </span>
          {query && (
            <Badge
              variant="secondary"
              className="pl-3 pr-2 py-1.5 gap-1.5 cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => {
                setQuery("");
                const params = new URLSearchParams(sp ?? "");
                params.delete("q");
                router.replace(`/news?${params.toString()}`);
              }}
            >
              Search: "{query}"
              <X className="w-3.5 h-3.5 ml-1" />
            </Badge>
          )}
          {selectedTopic && (
            <Badge
              variant="secondary"
              className="pl-3 pr-2 py-1.5 gap-1.5 cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => onTagClick(selectedTopic)}
            >
              <Tag className="w-3 h-3" />
              {selectedTopic}
              <X className="w-3.5 h-3.5 ml-1" />
            </Badge>
          )}
          {selectedDate && (
            <Badge
              variant="secondary"
              className="pl-3 pr-2 py-1.5 gap-1.5 cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => onDateChange(undefined)}
            >
              <Calendar className="w-3 h-3" />
              {new Date(selectedDate).toLocaleDateString()}
              <X className="w-3.5 h-3.5 ml-1" />
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-8 text-xs ml-auto"
          >
            Clear all filters
          </Button>
        </div>
      )}

      {/* News Grid */}
      <div className="max-w-7xl pb-12 mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {allNews.length === 0 && (
          <div className="col-span-full">
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg font-medium">
                {hasActiveFilters
                  ? "No news found matching your filters."
                  : "No news articles available."}
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAllFilters}
                  className="mt-4"
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        )}
        {allNews.map((item: PlainNews) => (
          <NewsCard key={item._id as string} article={item} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex overflow-x-auto w-full justify-center items-center gap-2 mt-12 pb-4">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="min-w-20"
          >
            Previous
          </Button>

          <div className="flex gap-1">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (num) => (
                <Button
                  size="sm"
                  key={num}
                  variant={num === currentPage ? "default" : "ghost"}
                  className={`min-w-10 ${
                    num === currentPage
                      ? "font-bold shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setCurrentPage(num)}
                >
                  {num}
                </Button>
              ),
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === pagination.totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="min-w-20"
          >
            Next
          </Button>
        </div>
      )}

      {/* Videos Section */}
      <section className="py-20 bg-gradient-to-br from-brand-50 to-cyber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-enterprise-900 mb-12">
            Latest Videos
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {newsVideos.map((video) => (
              <div key={video.id} className="group cursor-pointer">
                {/* Thumbnail */}
                <div className="relative overflow-hidden rounded-lg h-56 bg-black">
                  <OptimizedImage
                    src={video.thumbnail}
                    alt={video.title}
                    width={800}
                    height={450}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition">
                    <div className="w-16 h-16 bg-brand-500 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                      <Play className="w-8 h-8 text-white fill-white" />
                    </div>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-black/80 text-white text-xs px-2 py-1 rounded">
                    {video.duration}
                  </div>
                </div>

                {/* Content */}
                <div className="mt-4">
                  <h3 className="text-lg font-bold text-enterprise-800 mb-2 group-hover:text-brand-600">
                    {video.title}
                  </h3>

                  <p className="text-sm text-enterprise-600 mb-3 line-clamp-2">
                    {video.description}
                  </p>

                  <span className="text-xs text-gray-500">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    {video.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// NewsCard and NewsCardSkeleton components remain exactly the same...
// [Keep your existing NewsCard and NewsCardSkeleton code here]
// Professional News Card Component
const NewsCard = ({ article }: { article: PlainNews }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover-lift transition-all duration-500 group flex flex-col">
      <Link href={`/news/${article.slug}`}>
        <div className="relative overflow-hidden h-48">
          {article.coverImage ? (
            <Image
              src={`/api/upload/${article.coverImage}`}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-gray-300" />
            </div>
          )}

          {/* Category / Tag */}
          {article.tags?.[0] && (
            <div className="absolute top-3 left-3">
              <span className="bg-brand-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                {article.tags[0]}
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-6 flex flex-col flex-1">
        {/* Date */}
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <Calendar className="w-4 h-4 mr-2" />
          {formatDate(article.createdAt)}
        </div>

        {/* Title */}
        <Link href={`/news/${article.slug}`}>
          <h3 className="text-lg font-bold text-enterprise-800 mb-3 line-clamp-2 group-hover:text-brand-600 transition-colors">
            {article.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-enterprise-600 text-sm mb-4 line-clamp-3 flex-1">
          {article.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Tags */}
          <div className="flex gap-1">
            {article.tags?.slice(0, 2).map((tag, i) => (
              <span
                key={i}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-brand-600 hover:bg-brand-50"
            asChild
          >
            <Link href={`/news/${article.slug}`}>
              Read More
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

const NewsCardSkeleton = () => (
  <Card className="flex flex-col h-full overflow-hidden border">
    <div className="relative aspect-video w-full overflow-hidden bg-muted">
      <Skeleton className="w-full h-full" />
    </div>
    <div className="flex flex-col flex-1 p-5">
      <div className="flex gap-2 mb-3">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-16" />
      </div>
      <Skeleton className="h-6 w-full mb-2" />
      <Skeleton className="h-6 w-3/4 mb-3" />
      <div className="space-y-2 mb-4 flex-1">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="flex items-center justify-between pt-4 border-t mt-auto">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  </Card>
);
