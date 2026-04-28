import Blogs from "@/components/Blogs";
import SubscribeNewsletter from "@/components/NewsLetter";

const BlogPage = async () => {
  return (
    <div>
      <div className="">
        <Blogs />
      </div>
      <div className="relative">
        <SubscribeNewsletter />
      </div>
    </div>
  );
};

export default BlogPage;
