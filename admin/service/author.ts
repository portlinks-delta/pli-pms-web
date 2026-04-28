import { API_URL } from "@/constants/url";

async function getAuthors() {
  const res = await fetch(`${API_URL}/api/author`);
  const data = await res.json();
  return data;
}

export { getAuthors };
