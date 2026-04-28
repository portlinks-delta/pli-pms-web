"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Sparkles, ArrowRight, Calendar, Edit2 } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { PlainNews } from "@/types";
import { Skeleton } from "./ui/skeleton";
import Image from "next/image";

// ✅ backend serves files at this base URL
const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL!;
// e.g. "http://localhost:3001"

export function DashboardNews() {
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["news", currentPage],
    queryFn: async () => {
      const res = await fetch(`/api/news/dashboard?page=${currentPage}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    staleTime: 0,
  });

  const allNews: PlainNews[] = data?.foundNews ?? [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="container mx-auto px-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse bg-muted h-72 rounded-lg" />
          ))}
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

  const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL!;

  return (
    <section className="px-5 py-10">
      <div className="flex items-center justify-between px-5 py-10">
        <h1 className="text-3xl font-bold">News</h1>
        <Button asChild>
          <Link href="/dashboard/news-master/create">
            <ArrowRight /> Create
          </Link>
        </Button>
      </div>
      <div className="px-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {allNews.length === 0 && (
            <div className="col-span-4">
              <p className="text-center text-muted-foreground">No news found</p>
            </div>
          )}
          {allNews.map((item: PlainNews) => (
            <Card
              key={item._id as string}
              className="group relative flex flex-col h-full overflow-hidden border-2 
              transition-transform duration-300 will-change-transform
              hover:shadow-2xl hover:border-primary/50 hover:scale-[1.03]"
            >
              <Link
                href={`${FRONTEND_URL}/news/${item.slug}`}
                className="relative overflow-hidden"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  {item.coverImage ? (
                    <Image
                      src={`/api/upload/${item.coverImage}`}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                      placeholder="blur"
                      blurDataURL="https://placehold.co/600x400?text=loading"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                      No Image
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </div>
                <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                  {item.isPremium && (
                    <Badge className="bg-primary text-primary-foreground border-0 w-fit flex items-center gap-1.5 px-3 py-1.5 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" /> Premium
                    </Badge>
                  )}
                  {item.isSponsored && (
                    <Badge
                      variant="secondary"
                      className="border-0 shadow-xl flex items-center gap-1.5 px-3 py-1.5 font-bold"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Sponsored
                    </Badge>
                  )}
                </div>
              </Link>

              <CardHeader className="pb-3 pt-5 space-y-3">
                {item.status && (
                  <Badge className="bg-primary absolute top-3 left-3 text-primary-foreground border-0 w-fit flex items-center gap-1.5 px-3 py-1.5 font-bold">
                    {item.status}
                  </Badge>
                )}
                <Link href={`/news/${item.slug}`}>
                  <CardTitle className="text-xl py-0 font-bold line-clamp-2 leading-tight transition-colors group-hover:text-primary">
                    {item.title}
                  </CardTitle>
                </Link>
              </CardHeader>

              <CardContent className="grow">
                <CardDescription className="text-sm leading-relaxed line-clamp-3 text-muted-foreground">
                  {item.description}
                </CardDescription>
                <div className="flex text-left my-4 items-center gap-1.5 text-xs text-muted-foreground font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <time dateTime={item.createdAt}>
                    {formatDate(item.createdAt)}
                  </time>
                </div>
              </CardContent>

              <CardFooter className="flex gap-3 items-center flex-col justify-between pt-4 pb-5 border-t border-border/50">
                <Button
                  variant="default"
                  size="sm"
                  asChild
                  className="h-9 w-full px-4 font-semibold"
                >
                  <Link href={`/news/${item.slug}`}>
                    Read
                    <ArrowRight className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="h-9 w-full px-4 font-semibold"
                >
                  <Link href={`/dashboard/news-master/${item.slug}/edit`}>
                    Edit
                    <Edit2 className="ml-1.5 w-4 h-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {pagination && (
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
                      ? "bg-background border rounded text-primary font-bold"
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
}

export default DashboardNews;
