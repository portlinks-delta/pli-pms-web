import CreateBlogForm from "@/components/forms/CreateBlogForm";
import { getAuthors } from "@/service/author";
import { getTags } from "@/service/tags";
import { Authors, Tag } from "@/types";

const CreateBlogPage = async () => {
  const [authors, tags] = await Promise.all([
    await getAuthors(),
    await getTags(),
  ]);

  const cleanTags = {
    tags: tags.map((tag: Tag) => ({
      _id: tag._id.toString(),
      title: tag.title ?? "",
    })),
  };

  const cleanAuthors = {
    authors: authors.map((author: Authors) => ({
      _id: author._id.toString(),
      name: author.name,
      about: author.about,
      image: author.image,
      authorUsername: author.authorUsername,
    })),
  };

  return (
    <section>
      <h1 className="text-2xl font-bold p-5 mt-10">Create Blog</h1>
      <CreateBlogForm
        authors={cleanAuthors.authors}
        availableTags={cleanTags.tags}
      />
    </section>
  );
};

export default CreateBlogPage;
