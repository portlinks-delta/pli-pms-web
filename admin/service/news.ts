import { API_URL } from "@/constants/url";

async function getAllNews() {
  const res = await fetch(`${API_URL}/api/news`);
  return res.json();
}

async function getNewsBySlug(slug: string) {
  const res = await fetch(`${API_URL}/api/news/${slug}`);
  const data = await res.json();
  return await data;
}

async function getAjacentNews(currentId: string) {
  const res = await fetch(`${API_URL}/api/news/adjacent`);
  return res.json();
}

async function getSuggestedNews(currentId: string) {
  const res = await fetch(
    `${API_URL}/api/news/suggested?currentId=${currentId}`,
  );
  const data = await res.json();
  return data;
}
export { getAllNews, getNewsBySlug, getAjacentNews, getSuggestedNews };
