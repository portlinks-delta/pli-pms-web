import TagsTable from "@/components/TagsTable";
import { getTags } from "@/service/tags";

const NewsTags = async () => {
  const data = await getTags();
  return <TagsTable tags={data} />;
};

export default NewsTags;
