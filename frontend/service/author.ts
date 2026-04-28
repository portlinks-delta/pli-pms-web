import { API_URL } from "@/constants/url";

async function getAuthors() {
  const res = await fetch(`${API_URL}/api/author`);
  const data = await res.json();
  return data;
}

async function getAuthorByName(name: string) {
  const res = await fetch(`${API_URL}/api/author/${name}`);
  const data = await res.json();
  return data;
}

async function getNewsOfAuthor(authorId: string) {
  const res = await fetch(`${API_URL}/api/news/author/${authorId}`);
  const data = await res.json();
  return data;
}
async function getBlogOfAuthor(authorId: string) {
  const res = await fetch(`${API_URL}/api/blog/author/${authorId}`);
  const data = await res.json();
  return data;
}

export { getAuthors, getAuthorByName, getNewsOfAuthor, getBlogOfAuthor };
