import EditBlogForm from "@/components/forms/EditBlogForm";
import { getBlogBySlug } from "@/service/blog";
import { getTags } from "@/service/tags";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allTags = await getTags();
  const foundBlog = await getBlogBySlug(slug);

  const cleanedBlog = {
    _id: foundBlog?._id?.toString() ?? "",
    title: foundBlog?.title ?? "",
    slug: foundBlog?.slug ?? "",
    coverImage: foundBlog?.coverImage ?? "",
    content: foundBlog?.content ?? "",
    author: {
      _id: foundBlog?.author?._id?.toString() ?? "",
      name: foundBlog?.author?.name ?? "",
      about: foundBlog?.author?.about ?? "",
      image: foundBlog?.author?.image ?? "",
    },
    tags: Array.isArray(foundBlog?.tags) ? foundBlog?.tags : [],
    createdAt: foundBlog?.createdAt,
    updatedAt: foundBlog?.updatedAt,
  };

  return (
    <section className="w-full py-5 px-5 md:px-10">
      <h1 className="text-2xl font-bold py-10">
        Edit Article: <p className="text-lg font-normal block">{slug}</p>
      </h1>
      <EditBlogForm allTags={allTags} slug={slug} allBlog={cleanedBlog} />;
    </section>
  );
}
