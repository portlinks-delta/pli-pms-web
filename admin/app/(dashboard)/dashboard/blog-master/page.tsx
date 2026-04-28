import DashboardBlogPage from "@/components/DashboardBlogPage";
import { getAdminSession } from "@/lib/getAdminSession";

const BlogMasterPage = async () => {
  const session = await getAdminSession();
  return (
    <div>
      <h1 className="text-2xl font-bold py-10 px-5">Blog Master</h1>
      <DashboardBlogPage session={session} />
    </div>
  );
};

export default BlogMasterPage;
