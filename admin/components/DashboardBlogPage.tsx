"use client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { PlainBlog } from "@/types";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";

const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL!;
const DashboardBlogPage = ({ session }: { session: any }) => {
  const router = useRouter();
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp.get("q") ?? "");

  const page = Number(sp.get("page")) || 1;
  const limit = 5;

  const { data, isLoading } = useQuery({
    queryKey: ["blog", page],
    queryFn: async () => {
      const res = await fetch(`/api/blog?page=${page}&limit=${limit}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const blogs = data?.blogs ?? [];
  const pagination = data?.pagination;

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(sp);
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    router.replace(`/blog?${params.toString()}`);
  };

  if (isLoading) {
    return (
      <div className="container px-5 pt-36 w-full h-full">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 w-full ">
          <Card className=" animate-pulse bg-muted w-full h-[400px]" />
          <Card className=" animate-pulse bg-muted w-full h-[400px]" />
          <Card className=" animate-pulse bg-muted w-full h-[400px]" />
          <Card className=" animate-pulse bg-muted w-full h-[400px]" />
        </div>
      </div>
    );
  }

  return (
    <section className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Blog Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage, edit and publish your blog articles
          </p>
        </div>

        <Link href="/dashboard/blog-master/create">
          <Button>Create Blog</Button>
        </Link>
      </div>

      {/* Blog Cards */}
      {blogs.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="text-muted-foreground">No blogs found.</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {blogs.map((item: PlainBlog) => (
              <Card
                key={item._id as string}
                className="group hover:shadow-lg transition-all duration-300 pb-3"
              >
                {/* Image */}
                <Link href={`${FRONTEND_URL}/blog/${item.slug}`}>
                  <div className="relative aspect-video w-full overflow-hidden rounded-t-xl bg-muted">
                    {item.coverImage ? (
                      <Image
                        src={`/api/upload/${item.coverImage}`}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                        No Image
                      </div>
                    )}
                  </div>
                </Link>

                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="capitalize">
                      {item.status}
                    </Badge>
                    <time className="text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </time>
                  </div>

                  <CardTitle className="line-clamp-2 text-lg">
                    {item.title}
                  </CardTitle>
                </CardHeader>

                <CardFooter className="flex justify-between border-t pt-4">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/dashboard/blog-master/${item.slug}/edit`}>
                        Edit
                      </Link>
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          Delete
                        </Button>
                      </AlertDialogTrigger>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this blog?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={async () => {
                              const res = await fetch(
                                `/api/blog/${item.slug}`,
                                { method: "DELETE", credentials: "include" },
                              );
                              const data = await res.json();
                              if (!res.ok) return toast.error(data.error);
                              toast.success("Deleted successfully");
                              router.refresh();
                            }}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-6 pt-8">
              <Button
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => {
                  const params = new URLSearchParams(sp);
                  params.set("page", String(pagination.page - 1));
                  router.replace(`?${params.toString()}`);
                }}
              >
                Previous
              </Button>

              <span className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <Button
                variant="outline"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => {
                  const params = new URLSearchParams(sp);
                  params.set("page", String(pagination.page + 1));
                  router.replace(`?${params.toString()}`);
                }}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default DashboardBlogPage;
