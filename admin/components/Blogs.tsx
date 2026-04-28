"use client";

import { Card, CardFooter, CardHeader, CardTitle } from "./ui/card";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { formatDate } from "date-fns";
import { Button } from "./ui/button";
import { useQuery } from "@tanstack/react-query";
import { PlainBlog } from "@/types";
import Image from "next/image";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DatePicker } from "./DatePicker";
import { Skeleton } from "./ui/skeleton";

const Blogs = () => {
  const router = useRouter();
  const sp = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);

  const [date, setDate] = useState<Date | undefined>(() => {
    const dateParam = sp.get("date");
    return dateParam ? new Date(dateParam) : undefined;
  });

  useEffect(() => {
    const dateParam = sp.get("date");
    if (dateParam) {
      setDate(new Date(dateParam));
    } else {
      setDate(undefined);
    }
  }, [sp]);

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
    router.replace(`/blog?${params.toString()}`);
  };

  const selectedDate = sp.get("date");

  const { data, isLoading, error } = useQuery({
    queryKey: ["blog", currentPage, selectedDate],
    queryFn: async () => {
      const res = await fetch(
        `/api/blog?page=${currentPage}${
          selectedDate ? `&date=${selectedDate}` : ""
        }`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
        throw new Error(data.error);
      }
      return data;
    },
  });

  const blog = data?.foundBlog ?? [];
  const pagination = data?.pagination;

  if (isLoading) {
    return (
      <div className="container mx-auto mt-28 px-5">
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
      <div className="container mx-auto px-5">
        <p className="text-center text-red-500">
          Failed to load blogs. {error.message}
        </p>
      </div>
    );
  }

  return (
    <section className="container mx-auto px-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-10">
        <h1 className="text-2xl font-semibold">Portlinks India - Blogs</h1>
        <div className="flex justify-end items-center gap-2">
          <DatePicker date={date} setDate={onDateChange} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {blog.length === 0 && (
          <div className="col-span-4">
            <p className="text-center text-muted-foreground">
              {selectedDate
                ? `No blogs found from ${new Date(
                    selectedDate,
                  ).toLocaleDateString()} onwards`
                : "No blogs found"}
            </p>
          </div>
        )}
        {blog.map((item: PlainBlog) => (
          <Card
            key={item._id as string}
            className="group flex flex-col h-full overflow-hidden border-2 
transition-transform duration-300 will-change-transform
hover:shadow-2xl hover:border-primary/50 hover:scale-[1.03]"
          >
            <Link
              href={`/blog/${item.slug}`}
              className="relative overflow-hidden"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                {item.coverImage ? (
                  <Image
                    src={item.coverImage}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw,
                      (max-width: 1024px) 50vw,
                      25vw"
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
            </Link>
            <CardHeader className="pb-3 pt-5 space-y-3">
              <Link href={`/blog/${item.slug}`}>
                <CardTitle className="text-xl font-bold line-clamp-2 leading-tight transition-colors group-hover:text-primary">
                  {item.title}
                </CardTitle>
              </Link>
            </CardHeader>
            <CardFooter className="flex items-center justify-between pt-4 pb-5 border-t border-border/50">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(item.createdAt, "dd MMM yyyy HH:mm aa")}
              </div>
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="h-9 px-4 font-semibold group-hover:bg-primary group-hover:text-primary-foreground transition-all"
              >
                <Link href={`/blog/${item.slug}`}>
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
    </section>
  );
};

const BlogCardSkeleton = () => (
  <Card className="flex flex-col h-full overflow-hidden border-2">
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
      <Skeleton className="w-full h-full" />
    </div>
    <CardHeader className="pb-3 pt-5 space-y-3">
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-6 w-3/4" />
    </CardHeader>
    <CardFooter className="flex items-center justify-between pt-4 pb-5 border-t border-border/50">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-9 w-20" />
    </CardFooter>
  </Card>
);

export default Blogs;
