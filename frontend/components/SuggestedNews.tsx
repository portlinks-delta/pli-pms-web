import { PlainNews } from "@/types";
import Link from "next/link";
import { Button } from "./ui/button";
import { formatDate } from "@/lib/utils";
import { getSuggestedNews } from "@/service/news";

const SuggestedNews = async ({ currentNewsId }: { currentNewsId: string }) => {
  // const suggestedNews = await news
  //   .find({
  //     _id: { $ne: currentNewsId },
  //   })
  //   .limit(3)
  //   .sort({ createdAt: -1 })
  //   .lean();
  // const suggestedNews = await getSuggestedNews(currentNewsId);
  const suggestedNews = await getSuggestedNews(currentNewsId);
  const cleanNews = {
    news: suggestedNews.map((news: any) => ({
      _id: news._id.toString(),
      title: news.title,
      slug: news.slug,
      description: news.description,
      coverImage: news.coverImage,
      createdAt: news.createdAt,
    })),
  };

  return (
    <section className="my-10 w-full px-5 md:px-0 max-w-5xl mx-auto">
      <h1 className="text-2xl py-3">Suggested News</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cleanNews.news.map((news: PlainNews) => {
          return (
            <article
              key={news._id as string}
              className="group flex flex-col h-full rounded overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <Link href={`/news/${news.slug}`} className="block">
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={news.coverImage}
                    alt={news.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </Link>
              <div className="flex flex-col grow p-5">
                <Link href={`/news/${news.slug}`} className="block mb-3">
                  <h2 className="text-xl font-semibold line-clamp-2 leading-tight">
                    {news.title}
                  </h2>
                </Link>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-auto">
                  {news.description}
                </p>

                <div className="flex justify-between items-center mt-5 pt-4 border-t border-border">
                  <Link href={`/news/${news.slug}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3 hover:bg-primary/10 hover:text-primary"
                    >
                      Read More →
                    </Button>
                  </Link>
                  <time
                    dateTime={news.createdAt}
                    className="text-xs text-muted-foreground font-medium"
                  >
                    {formatDate(news.createdAt)}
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

export default SuggestedNews;
