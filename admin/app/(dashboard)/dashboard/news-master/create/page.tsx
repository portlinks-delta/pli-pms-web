import CreateNewsForm from "@/components/forms/CreateNewsForm";
import { getAuthors } from "@/service/author";
import { getTags } from "@/service/tags";
import { Authors, Tag } from "@/types";

const NewsCreate = async () => {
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
    <section className="max-w-7xl py-5 px-5 md:px-10">
      <h1 className="text-2xl font-bold py-10">Create New Article</h1>
      <CreateNewsForm
        authors={cleanAuthors.authors}
        availableTags={cleanTags.tags}
      />
    </section>
  );
};

export default NewsCreate;
