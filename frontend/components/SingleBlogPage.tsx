import DisplayQuillContent from "./display-content";
import { formatDate, getReadTime, stripHtml } from "@/lib/utils";
import Link from "next/link";
import Comments from "./Comments";
import { getFrontendSession } from "@/lib/getFrontendSession";
import SuggestedBlogs from "./SuggestedBlogs";
import TextToSpeech from "./TextToSpeech";
import SwipeWrapperBlog from "./SwipWrapperBlog";
import NewsTopics from "./NewsTopics";
import { getBlogBySlug } from "@/service/blog";
import { getCommentsByTargetIdAndType } from "@/service/comments";

const SingleBlogPage = async ({ slug }: { slug: string }) => {
  const foundBlog = await getBlogBySlug(slug);
  const session = await getFrontendSession();

  if (!session) {
    return <div>Please login to continue</div>;
  }

  const comments = await getCommentsByTargetIdAndType(foundBlog._id, "Blog");
  const serializedComments = comments.map((comment: any) => ({
    _id: comment._id.toString(),
    comment: comment.comment,
    createdAt: new Date(comment.createdAt).toISOString(),
    updatedAt: comment.updatedAt
      ? new Date(comment.updatedAt).toISOString()
      : null,
    userId: {
      _id: comment.userId._id.toString(),
      name: comment.userId.name,
      email: comment.userId.email,
    },
    newsId: foundBlog._id.toString(),
  }));

  const cleanTags = foundBlog.tags.map((tag: string) =>
    tag.replace(/\s+/g, "-"),
  );

  const readTime = getReadTime(foundBlog.content);

  return (
    <article className="my-10">
      <SwipeWrapperBlog
        currentBlogId={foundBlog._id.toString()}
        currentSlug={slug}
      >
        <h1 className="text-xl my-5 md:text-4xl font-bold text-center">
          {foundBlog.title}
        </h1>

        <p className="text-sm text-center my-5">{`${readTime} min read`}</p>

        <TextToSpeech text={stripHtml(foundBlog.content)} />

        <div className="flex justify-center items-center gap-3 hover:underline my-5">
          <Link
            href={`/author/${foundBlog.author
              ? foundBlog.author.name.replace(/\s+/g, "-")
              : "NO-AUTHOR-FOUND"
              }`}
          >
            Author: {foundBlog?.author?.name}
          </Link>

          <p className="text-sm text-muted-foreground">
            {formatDate(foundBlog.createdAt)}
          </p>
        </div>

        <div className="max-w-4xl mx-auto px-5 my-5">
          <img src={foundBlog.coverImage} alt={foundBlog.title} />
        </div>

        <div className="max-w-4xl mx-auto px-5 my-5">
          <DisplayQuillContent htmlContent={foundBlog.content} />
          <NewsTopics page={"blog"} tags={cleanTags} />
        </div>

        <SuggestedBlogs currentBlogId={foundBlog._id.toString()} />

        <Comments
          targetType="Blog"
          initialComments={serializedComments}
          newsId={foundBlog._id.toString()}
          userId={session.userId}
        />
      </SwipeWrapperBlog>
    </article>
  );
};

export default SingleBlogPage;
