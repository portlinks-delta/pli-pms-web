import { API_URL } from "@/constants/url";

async function getBlogBySlug(slug: string) {
  const res = await fetch(`${API_URL}/api/blog/${slug}`);
  const data = await res.json();
  return await data;
}

async function getSuggestedBlogs(currentId: string) {
  const res = await fetch(
    `${API_URL}/api/blog/suggested?currentId=${currentId}`,
  );
  const data = await res.json();
  return data;
}
export { getBlogBySlug, getSuggestedBlogs };
