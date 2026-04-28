import AuthorsTable from "@/components/AuthorTable";
import CreateAuthor from "@/components/forms/CreateAuthor";
import { getAuthors } from "@/service/author";

type Author = {
  _id: string;
  name: string;
  about: string;
  image: string;
  authorUsername: string;
};
const AuthorMaster = async () => {
  const authors: Author[] = await getAuthors();
  const cleanAuthors = {
    authors: authors.map((author) => ({
      _id: author._id.toString(),
      name: author.name,
      about: author.about,
      image: author.image,
      authorUsername: author.authorUsername,
    })),
  };
  return (
    <section className="p-6 flex flex-col justify-between items-start gap-6 w-full">
      <CreateAuthor />
      <div className="w-full">
        <AuthorsTable authors={cleanAuthors.authors} />
      </div>
    </section>
  );
};

export default AuthorMaster;
