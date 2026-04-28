import DisplayQuillContent from "@/components/display-content";
import { Button } from "@/components/ui/button";
import { formatDate, getReadTime, stripHtml } from "@/lib/utils";
import Link from "next/link";
import { Metadata } from "next";
import ShareButton from "@/components/ShareButton";
import NewsTopics from "@/components/NewsTopics";
import { notFound } from "next/navigation";
import SubscribeNewsletter from "@/components/NewsLetter";
import SuggestedNews from "@/components/SuggestedNews";
import Comments from "@/components/Comments";
import { getFrontendSession } from "@/lib/getFrontendSession";
import ScrollProgress from "@/components/ui/scroll-progress";
import TextToSpeech from "@/components/TextToSpeech";
import { Notes } from "@/components/Notes";
import SwipeWrapper from "@/components/SwipWrapper";
import { getNewsBySlug } from "@/service/news";
import { getCommentsByTargetIdAndType } from "@/service/comments";
import { getAds } from "@/lib/server/getAds";
import SidebarAd from "@/components/ads/SidebarAd";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getNewsBySlug(slug);

  if (!item) return { title: "News Not Found" };

  const ogImage =
    item.coverImage && item.coverImage?.startsWith("http")
      ? item.coverImage
      : `${process.env.NEXT_PUBLIC_SITE_URL}${item.coverImage}`;

  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/news/${slug}`;

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      url,
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630, alt: item.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.description,
      images: [ogImage],
    },
  };
}

// ─── Sidebar Ad Column ─────────────────────────────────────────────────────────

// ===============================================================================

// ─── Page ──────────────────────────────────────────────────────────────────────

const SingleNewsPage = async ({ params }: PageProps) => {
  const { slug } = await params;

  const session = await getFrontendSession();
  const newsDoc = await getNewsBySlug(slug);

  if (!newsDoc) notFound();

  const comments = await getCommentsByTargetIdAndType(
    newsDoc._id?.toString(),
    "News",
  );

  const serializedComments = (comments || [])?.map((comment: any) => ({
    _id: comment._id?.toString(),
    comment: comment.comment,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    userId: {
      _id: comment.userId?._id?.toString(),
      name: comment.userId?.name,
      email: comment.userId?.email,
    },
    newsId: comment.targetId?.toString(),
  }));

  const readTime = getReadTime(newsDoc.content || "");
  const cleanTags = (newsDoc.tags || []).map((tag: string) =>
    tag.replace(/\s+/g, "-"),
  );
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/news/${newsDoc.slug}`;

  const sidebarAdCount = calculateAds(readTime);

  // in-article ads every ~2 minutes
  const inBetweenCount = Math.max(1, Math.floor(readTime / 2));

  const sidebarAdsData = await getAds("news", "sidebar", sidebarAdCount);
  const inbetweenAdsData = await getAds("news", "inBetween", inBetweenCount);

  const sidebarAds = sidebarAdsData?.ads || [];
  const inbetweenAd = inbetweenAdsData?.ads || [];
  return (
    <>
      <ScrollProgress />
      <div className="max-w-7xl mx-auto px-4 xl:px-6 my-16">
        <div className="grid gap-5 grid-cols-1 xl:grid-cols-[160px_minmax(0,1fr)_160px] 2xl:grid-cols-[200px_minmax(0,1fr)_200px]  items-start">
          <aside className="hidden xl:block top-20 sticky">
            <SidebarAd ads={sidebarAds} />
          </aside>

          <main className="min-w-0 w-full">
            <SwipeWrapper currentSlug={newsDoc.slug}>
              <article className="w-full max-w-3xl mx-auto">
                <header className="mb-12 text-center">
                  <h1 className="text-3xl font-bold mb-6 leading-tight">
                    {newsDoc.title}
                  </h1>
                  <p className="text-base text-muted-foreground font-medium mb-4 leading-relaxed mx-auto">
                    {newsDoc.description}
                  </p>
                  <p className="text-sm my-5">{`${readTime} min read`}</p>

                  <div className="flex justify-center my-10 items-center gap-2">
                    <Link
                      href={`/author/${newsDoc?.author
                        ? newsDoc.author.name.replace(/\s+/g, "-")
                        : "NO-AUTHOR-FOUND"
                        }`}
                      className="flex items-center gap-2 hover:underline "
                    >
                      <img
                        src={newsDoc.author?.image || ""}
                        alt="user-pic"
                        className="size-6 rounded-full"
                      />
                      <span>{newsDoc.author?.name || "Unknown Author"}</span>
                    </Link>
                    •
                    <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                      <time dateTime={newsDoc.createdAt}>
                        {formatDate(newsDoc.createdAt)}
                      </time>
                    </div>
                  </div>
                  <TextToSpeech text={stripHtml(newsDoc.content)} />

                  {newsDoc.isPremium && (
                    <Badge variant="secondary" className="text-base my-5">
                      {newsDoc.isPremium}
                      <Star className="ml-1 text-yellow-500 " />
                      Premium News Article
                    </Badge>
                  )}
                </header>

                <div className="prose-container">
                  <DisplayQuillContent
                    htmlContent={newsDoc.content}
                    ads={inbetweenAd}
                  />
                </div>

                <NewsTopics page="news" tags={cleanTags} />

                <Comments
                  targetType="News"
                  initialComments={serializedComments}
                  newsId={newsDoc._id.toString()}
                  userId={session?.userId || ""}
                />

                <footer className="mt-12 border-t pt-6 flex flex-wrap gap-4">
                  <ShareButton
                    title={newsDoc.title}
                    desc={newsDoc.description}
                    url={url}
                  />
                  <Button asChild variant="secondary">
                    <Link href="/news">← Back to News</Link>
                  </Button>
                  <Notes newsId={newsDoc._id.toString()} />
                </footer>
              </article>

              <SuggestedNews currentNewsId={newsDoc._id.toString()} />
              <SubscribeNewsletter />
            </SwipeWrapper>
          </main>

          <aside className="hidden xl:block top-20 sticky">
            <SidebarAd ads={sidebarAds} />
          </aside>
        </div>
      </div>
    </>
  );
};

export default SingleNewsPage;

export function calculateAds(readTime: number) {
  const density = 1.2;
  const ads = Math.round(readTime * density);
  const ans = Math.min(Math.max(ads, 3), 10);
  return ans;
}
