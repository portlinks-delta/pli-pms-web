"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, Calendar, BookOpen } from "lucide-react";
import { formatDate } from "date-fns";
import Link from "next/link";
import { useSession } from "@/providers/SessionProvider";

const Notes = () => {
  const { session } = useSession();
  const { data, isLoading, error } = useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const res = await fetch("/api/notes");
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to fetch notes");
        throw new Error("Fetch failed");
      }
      return data;
    },
  });

  if (!session) {
    return (
      <div className="container text-center flex flex-col justify-center items-center mx-auto px-4 py-16 max-w-7xl">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">
            Please log in to view your notes
          </h3>
          <p className="text-sm  text-muted-foreground max-w-md">
            You need to be logged in to access your saved notes. Please log in
            to continue.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid gap-4 sm:gap-5 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="rounded-full bg-destructive/10 p-4">
            <FileText className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Failed to load notes</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              We couldn't retrieve your notes. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="rounded-full bg-muted p-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">No notes yet</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Start taking notes on articles you find interesting. They'll
              appear here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 max-w-7xl">
      <div className="mb-6 sm:mb-8 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Your Notes
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          {data.length} {data.length === 1 ? "note" : "notes"} saved
        </p>
      </div>

      <div className="grid gap-4 sm:gap-5 md:gap-6 grid-cols-1">
        {data.map((note: any) => (
          <Card
            key={note._id}
            className="py-4 group relative overflow-hidden border bg-card transition-all duration-200 hover:shadow-lg hover:border-primary/50"
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base sm:text-lg line-clamp-2 leading-snug">
                    {note.note}
                  </CardTitle>
                </div>
                <div className="rounded-full bg-primary/10 p-2 flex-shrink-0">
                  <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-0">
              {note.news ? (
                <div className="flex items-center gap-2 rounded-md border px-3 py-2 transition-colors hover:bg-muted">
                  <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                    <Link href={`/news/${note.news.slug}`}>
                      {note.news.slug || "Untitled Article"}
                    </Link>
                  </span>
                </div>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  No article linked
                </Badge>
              )}

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <time dateTime={note.createdAt}>
                  {formatDate(note.createdAt, "hh:mm a, MMMM dd, yyyy")}
                </time>
              </div>
            </CardContent>

            {/* Hover Effect Border */}
            <div className="absolute inset-0 border-2 border-primary opacity-0 rounded-lg transition-opacity group-hover:opacity-100 pointer-events-none" />
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Notes;
