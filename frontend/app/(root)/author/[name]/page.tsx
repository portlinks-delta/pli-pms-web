import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import {
  getAuthorByName,
  getBlogOfAuthor,
  getNewsOfAuthor,
} from "@/service/author";
interface PageProps {
  params: Promise<{
    name: string;
  }>;
}
interface AuthorDoc {
  _id: any;
  name: string;
  about: string;
  image: string;
}
const Avatar = async ({ params }: PageProps) => {
  const { name } = await params;
  const decodedName = decodeURIComponent(name.replace(/-/g, " "));

  // const authorRaw = (await AuthorModel.findOne({
  //   name: { $regex: new RegExp(`^${decodedName}$`, "i") },
  // })
  //   .lean()
  //   .exec()) as AuthorDoc | null;

  const authorRaw = await getAuthorByName(decodedName);
  if (!authorRaw) {
    notFound();
  }
  const author = {
    _id: authorRaw._id?.toString() || "",
    name: authorRaw.name || "",
    about: authorRaw.about || "",
    image: authorRaw.image || "/assets/avatar.png",
  };

  const authorNews = await getNewsOfAuthor(author._id);
  const authorBlog = await getBlogOfAuthor(author._id);

  const combinedPosts = [
    ...(authorNews?.newsByAuthor ?? []).map((item: any) => ({
      ...item,
      type: "news",
    })),

    ...(authorBlog?.blogByAuthor ?? []).map((item: any) => ({
      ...item,
      type: "blog",
    })),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="max-w-5xl mx-auto my-20 px-4">
      <div className="flex justify-center mb-4">
        <img
          src={author.image}
          alt={`${author.name} avatar`}
          className="w-28 h-28 rounded-full shadow object-cover"
        />
      </div>
      <h1 className="text-3xl font-semibold text-center mb-2">{author.name}</h1>
      <div className="text-center">
        <span className="ml-2">{author.about}</span>
      </div>
      <div className="mt-20">
        <h2 className="text-2xl font-semibold mb-4">
          News and blogs by {author.name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {combinedPosts.length === 0 && (
            <p className="text-muted-foreground">
              No posts found for this author
            </p>
          )}

          {combinedPosts.map((n: any) => (
            <article
              key={n._id}
              className="group flex w-full flex-col h-full rounded overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <Link href={`/${n.type}/${n.slug}`} className="block">
                <div className="relative aspect-video w-full overflow-hidden bg-muted">
                  <img
                    src={n.coverImage}
                    alt={n.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </Link>

              <div className="flex flex-col grow p-5">
                <Link href={`/${n.type}/${n.slug}`} className="block mb-3">
                  <h2 className="text-xl font-semibold line-clamp-2 leading-tight">
                    {n.title}
                  </h2>
                </Link>

                <p className="text-sm text-muted-foreground line-clamp-3 mb-auto">
                  {n.description}
                </p>

                <div className="flex justify-between items-center mt-5 pt-4 border-t border-border">
                  <Link href={`/${n.type}/${n.slug}`}>
                    <Button variant="ghost" size="sm">
                      Read More →
                    </Button>
                  </Link>

                  <time className="text-xs text-muted-foreground">
                    {formatDate(n.createdAt)}
                  </time>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
export default Avatar;

// import React from "react";

// const page = () => {
//   return <div>page</div>;
// };

// export default page;
