import EditNewsForm from "@/components/forms/EditNewsForm";
import { getAuthors } from "@/service/author";
import { getNewsBySlug } from "@/service/news";
import { getTags } from "@/service/tags";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allTags = await getTags();
  const authors = await getAuthors();
  const foundNews = await getNewsBySlug(slug);

  const cleanedNews = {
    _id: foundNews?._id?.toString() ?? "",
    title: foundNews?.title ?? "",
    description: foundNews?.description ?? "",
    slug: foundNews?.slug ?? "",
    coverImage: foundNews?.coverImage ?? "",
    content: foundNews?.content ?? "",
    author: {
      _id: foundNews?.author?._id?.toString() ?? "",
      name: foundNews?.author?.name ?? "",
      about: foundNews?.author?.about ?? "",
      image: foundNews?.author?.image ?? "",
    },
    tags: Array.isArray(foundNews?.tags) ? foundNews?.tags : [],
    createdAt: foundNews?.createdAt ?? new Date().toISOString(),
    updatedAt: foundNews?.updatedAt ?? new Date().toISOString(),
  };

  return (
    <section className="w-full py-5 px-5 md:px-10">
      <h1 className="text-2xl font-bold py-10">
        Edit Article: <p className="text-lg font-normal block">{slug}</p>
      </h1>
      <EditNewsForm
        authors={authors}
        availableTags={allTags}
        slug={slug}
        allNews={cleanedNews}
      />
    </section>
  );
}
