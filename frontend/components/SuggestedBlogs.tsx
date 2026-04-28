import Link from "next/link";
import { Button } from "./ui/button";
import { formatDate } from "@/lib/utils";
import { getSuggestedBlogs } from "@/service/blog";

const SuggestedBlogs = async ({ currentBlogId }: { currentBlogId: string }) => {
  const allSuggestedBlogs = await getSuggestedBlogs(currentBlogId);
  const cleanBlogs = {
    blog: allSuggestedBlogs.map((news: any) => ({
      _id: news._id.toString(),
      title: news.title,
      slug: news.slug,
      coverImage: news.coverImage,
      createdAt: news.createdAt,
    })),
  };

  return (
    <section className="my-10 w-full px-5 md:px-0 max-w-5xl mx-auto">
      <h1 className="text-2xl py-3">Suggested Blog</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cleanBlogs.blog.map((b: any) => {
          return (
            <article
              key={b._id as string}
              className="group flex flex-col h-full rounded overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <Link href={`/blog/${b.slug}`} className="block">
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={
                      b.coverImage ||
                      "https://placehold.co/600x400?text=No%20Image"
                    }
                    alt={b.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </Link>
              <div className="flex flex-col grow p-5">
                <Link href={`/news/${b.slug}`} className="block mb-3">
                  <h2 className="text-xl font-semibold line-clamp-2 leading-tight">
                    {b.title}
                  </h2>
                </Link>
                <div className="flex justify-between items-center mt-5 pt-4 border-t border-border">
                  <Link href={`/blog/${b.slug}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3 hover:bg-primary/10 hover:text-primary"
                    >
                      Read More →
                    </Button>
                  </Link>
                  <time
                    dateTime={b.createdAt}
                    className="text-xs text-muted-foreground font-medium"
                  >
                    {formatDate(b.createdAt)}
                  </time>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default SuggestedBlogs;
