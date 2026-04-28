"use client";

import { Card, CardTitle } from "./ui/card";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  List,
  X,
  Tag,
  Clock,
  TrendingUp,
  Search,
  FileText,
  Play,
  BookOpen,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { Button } from "./ui/button";
import { useQuery } from "@tanstack/react-query";
import { PlainBlog } from "@/types";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DatePicker } from "./DatePicker";
import { Skeleton } from "./ui/skeleton";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import Image from "next/image";
import OptimizedImage from "./OptimisedImage";
import { newsVideos } from "@/constants";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const Blogs = () => {
  const router = useRouter();
  const sp = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);

  // Get search term from URL params
  const searchQuery = sp?.get("search") ?? "";
  const selectedDate = sp?.get("date");

  const [date, setDate] = useState<Date | undefined>(() => {
    const dateParam = sp?.get("date");
    return dateParam ? new Date(dateParam) : undefined;
  });

  // Sync date state with URL params when they change
  useEffect(() => {
    const dateParam = sp?.get("date");
    if (dateParam) {
      setDate(new Date(dateParam));
    } else {
      setDate(undefined);
    }
  }, [sp]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDate]);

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
    router.replace(`/blog?${params.toString()}`);
  };

  // Main query
  const { data, isLoading, error } = useQuery({
    queryKey: ["blog", currentPage, selectedDate, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      if (selectedDate) params.set("date", selectedDate);
      if (searchQuery) params.set("search", searchQuery);

      const res = await fetch(`/api/blog?${params.toString()}`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
        throw new Error(data.error);
      }
      return data;
    },
  });

  const blog = data?.blogs ?? [];
  const pagination = data?.pagination;

  // Tags query
  const {
    data: tagsData,
    isLoading: tagsLoading,
    error: tagsError,
  } = useQuery({
    queryKey: ["blog-tags"],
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

    if (searchQuery === tag) {
      params.delete("search");
    } else {
      params.set("search", tag);
    }

    setCurrentPage(1);
    router.replace(`/blog?${params.toString()}`);
  };

  const onAllClick = () => {
    const params = new URLSearchParams(sp ?? "");
    params.delete("search");
    setCurrentPage(1);
    router.replace(`/blog?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setCurrentPage(1);
    router.replace("/blog");
  };

  const hasActiveFilters = searchQuery || selectedDate;

  if (isLoading) {
    return (
      <div className="container mx-auto px-5 py-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <BlogCardSkeleton />
          <BlogCardSkeleton />
          <BlogCardSkeleton />
          <BlogCardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-5 py-8">
        <div className="text-center py-12 bg-destructive/10 rounded-lg border border-destructive/20">
          <p className="text-destructive font-medium">
            Failed to load blogs. {error.message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="relative pt-24 pb-16 bg-gradient-to-br from-brand-400 via-brand-500 to-cyber-500 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 to-electric-500/10 pointer-events-none z-20"></div>
        <div className="absolute inset-0 bg-circuit-pattern opacity-5 pointer-events-none z-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 z-30">
          <div
            className={`text-center transition-all duration-1000 "opacity-100 translate-y-0"}`}
          >
            <div className="inline-flex items-center bg-gradient-to-r from-brand-500/40 to-tech-500/40 text-white text-sm font-medium px-4 py-2 rounded-full mb-6 border border-brand-400/30 backdrop-blur-md shadow-lg shadow-brand-500/20">
              <BookOpen className="w-4 h-4 mr-2 animate-pulse" />
              Industry Insights & Updates
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
              Maritime{" "}
              <span className="text-cyan-300 font-extrabold">Innovation</span>{" "}
              Blog
            </h1>
            <p className="text-xl text-gray-100 mb-8 leading-relaxed drop-shadow-md font-medium max-w-3xl mx-auto">
              Stay updated with the latest trends, technologies, and insights in
              maritime logistics and port operations.
            </p>
            <Button
              onClick={() => router.push("/")}
              size="lg"
              variant="outline"
              className="border-2 border-white text-white font-bold bg-white/15 hover:bg-white/30 px-8 py-3 text-lg backdrop-blur-sm drop-shadow-lg transition-all duration-300"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto py-12 w-full">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 w-full items-center justify-center gap-3 mb-8">
          <Badge
            onClick={onAllClick}
            variant={!searchQuery ? "default" : "secondary"}
            className={`px-4 py-2.5 border border-border hover:scale-105 cursor-pointer rounded-lg w-full text-sm font-medium transition-all duration-200 ${
              !searchQuery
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
                variant={searchQuery === title ? "default" : "secondary"}
                className={`px-4 py-2.5 border border-border hover:scale-105 cursor-pointer rounded-lg w-full text-sm font-medium transition-all duration-200 ${
                  searchQuery === title
                    ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                    : "hover:bg-muted hover:border-primary/30"
                }`}
              >
                {title}
              </Badge>
            ))
          )}
        </div>

        <div className="px-5 mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const search = formData.get("search") as string;

              const params = new URLSearchParams(sp ?? "");
              if (search.trim()) {
                params.set("search", search.trim());
              } else {
                params.delete("search");
              }
              setCurrentPage(1);
              router.replace(`/blog?${params.toString()}`);
            }}
            className="flex items-center justify-between gap-4"
          >
            <Input
              name="search"
              placeholder="Search blogs..."
              defaultValue={searchQuery}
              type="search"
              className="w-full"
            />
            <Button type="submit">
              <Search className="w-4 h-4" />
            </Button>
            <div className="flex justify-end items-center gap-2">
              <DatePicker date={date} setDate={onDateChange} />
            </div>
          </form>
        </div>

        <div className="px-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h1 className="text-2xl font-semibold">Portlinks India - Blogs</h1>
          </div>

          {hasActiveFilters && (
            <div className="mb-6 flex flex-wrap items-center gap-2 p-4 bg-muted/50 rounded-lg border">
              <span className="text-sm font-medium text-muted-foreground">
                Active filters:
              </span>
              {searchQuery && (
                <Badge
                  variant="secondary"
                  className="pl-3 pr-2 py-1.5 gap-1.5 cursor-pointer hover:bg-secondary/80 transition-colors"
                  onClick={() => {
                    const params = new URLSearchParams(sp ?? "");
                    params.delete("search");
                    router.replace(`/blog?${params.toString()}`);
                  }}
                >
                  <Tag className="w-3 h-3" />
                  {searchQuery}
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blog.length === 0 && (
              <div className="col-span-full">
                <div className="text-center py-16 bg-muted/30 rounded-lg border-2 border-dashed">
                  <p className="text-muted-foreground text-lg font-medium">
                    {hasActiveFilters
                      ? "No blogs found matching your filters."
                      : "No blog articles available."}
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
            {blog.map((item: PlainBlog) => (
              <BlogCard key={item._id as string} article={item} />
            ))}
          </div>

          {pagination && (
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
                {Array.from(
                  { length: pagination.totalPages },
                  (_, i) => i + 1,
                ).map((num) => (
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
                ))}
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
        </div>
      </section>
    </>
  );
};

const BlogCard = ({ article }: { article: PlainBlog }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover-lift transition-all duration-500 group flex flex-col">
      <Link href={`/blog/${article.slug}`}>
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

          {/* Tag Badge (like NewsCard) */}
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
        <Link href={`/blog/${article.slug}`}>
          <h3 className="text-lg font-bold text-enterprise-800 mb-3 line-clamp-2 group-hover:text-brand-600 transition-colors">
            {article.title}
          </h3>
        </Link>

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

          {/* Read More */}
          <Button
            variant="ghost"
            size="sm"
            className="text-brand-600 hover:bg-brand-50"
            asChild
          >
            <Link href={`/blog/${article.slug}`}>
              Read More
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

const BlogCardSkeleton = () => (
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

export default Blogs;
