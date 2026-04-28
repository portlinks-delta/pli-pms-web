import SingleBlogPage from "@/components/SingleBlogPage";

const SingleBlog = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;
  return (
    <div>
      <SingleBlogPage slug={slug} />
    </div>
  );
};

export default SingleBlog;
