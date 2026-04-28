"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Sparkles, ArrowRight, Calendar } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { PlainNews } from "@/types";
import { Skeleton } from "./ui/skeleton";
import Image from "next/image";
import { DatePicker } from "./DatePicker";
import { API_URL } from "@/constants/url";

export const NewsComponent = () => {
  const router = useRouter();
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp.get("q") ?? "");
  const [currentPage, setCurrentPage] = useState(1);

  // Initialize date from URL params
  const [date, setDate] = useState<Date | undefined>(() => {
    const dateParam = sp.get("date");
    return dateParam ? new Date(dateParam) : undefined;
  });

  // Sync date state with URL params when they change
  useEffect(() => {
    const dateParam = sp.get("date");
    if (dateParam) {
      setDate(new Date(dateParam));
    } else {
      setDate(undefined);
    }
  }, [sp]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(sp);
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    router.replace(`/news?${params.toString()}`);
  };

  const onDateChange = (selectedDate: Date | undefined) => {
    setDate(selectedDate);

    const params = new URLSearchParams(sp);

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

  const selectedDate = sp.get("date");

  const { data, isLoading, error } = useQuery({
    queryKey: ["news", currentPage, selectedDate],
    queryFn: async () => {
      const res = await fetch(
        `/api/news?page=${currentPage}${
          selectedDate ? `&date=${selectedDate}` : ""
        }`,
      );
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const allNews: PlainNews[] = data?.foundNews ?? [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="container mx-auto px-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          <NewsCardSkeleton />
          <NewsCardSkeleton />
          <NewsCardSkeleton />
          <NewsCardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p className="text-center text-red-500">
          Failed to load news. {error.message}
        </p>
      </div>
    );
  }

  return (
    <section className="container mx-auto py-5">
      <div className="px-5">
        <div className="mb-8 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 w-full">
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

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {allNews.length === 0 && (
            <div className="col-span-4">
              <p className="text-center text-muted-foreground">
                {selectedDate
                  ? `No news found from ${new Date(
                      selectedDate,
                    ).toLocaleDateString()} onwards`
                  : "No news found"}
              </p>
            </div>
          )}
          {allNews.map((item: PlainNews) => (
            <Card
              key={item._id as string}
              className="group flex flex-col h-full overflow-hidden border-2 
transition-transform duration-300 will-change-transform
hover:shadow-2xl hover:border-primary/50 hover:scale-[1.03]"
            >
              <Link
                href={`/news/${item.slug}`}
                className="relative overflow-hidden"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  {item.coverImage ? (
                    <Image
                      src={item.coverImage}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw,
         (max-width: 1024px) 50vw,
         25vw"
                      unoptimized
                      className="object-cover"
                      placeholder={"blur"}
                      blurDataURL={`https://placehold.co/600x400?text=no+image`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                      No Image
                    </div>
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </div>
                <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                  {item.isPremium && (
                    <Badge className="bg-primary text-primary-foreground border-0 shadow-xl flex items-center gap-1.5 px-3 py-1.5 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" /> Premium
                    </Badge>
                  )}
                  {item.isSponsored && (
                    <Badge
                      variant="secondary"
                      className="border-0 shadow-xl flex items-center gap-1.5 px-3 py-1.5 font-bold"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Sponsored
                    </Badge>
                  )}
                </div>
              </Link>
              <CardHeader className="">
                <Link href={`/news/${item.slug}`}>
                  <CardTitle className="text-xl font-bold line-clamp-2 leading-tight transition-colors group-hover:text-primary">
                    {item.title}
                  </CardTitle>
                </Link>
              </CardHeader>
              <CardContent className="grow">
                <CardDescription className="text-sm leading-relaxed line-clamp-3 text-muted-foreground">
                  {item.description}
                </CardDescription>
              </CardContent>
              <CardFooter className="flex items-center justify-between pt-4 pb-5 border-t border-border/50">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={item.createdAt}>
                    {formatDate(item.createdAt)}
                  </time>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  asChild
                  className="h-9 px-4 font-semibold group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                >
                  <Link href={`/news/${item.slug}`}>
                    Read{" "}
                    <ArrowRight className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        {/* Pagination Controls */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex overflow-x-auto w-full justify-center items-center gap-3 mt-8">
            <Button
              variant="outline"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Prev
            </Button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (num) => (
                <Button
                  variant="link"
                  key={num}
                  className={
                    num === currentPage
                      ? "text-underline bg-background border rounded text-primary font-bold"
                      : "text-foreground"
                  }
                  onClick={() => setCurrentPage(num)}
                >
                  {num}
                </Button>
              ),
            )}

            <Button
              variant="outline"
              disabled={currentPage === pagination.totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

const NewsCardSkeleton = () => (
  <Card className="flex flex-col h-full overflow-hidden border-2">
    <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
      <Skeleton className="w-full h-full" />
    </div>
    <CardHeader className="pb-3 pt-5 space-y-3">
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
    </CardHeader>
    -
    <CardContent className="grow pb-4 space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </CardContent>
    <CardFooter className="flex items-center justify-between pt-4 pb-5 border-t border-border/50">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-20" />
    </CardFooter>
  </Card>
);
