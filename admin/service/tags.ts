import { API_URL } from "@/constants/url";

async function getTags() {
  const response = await fetch(`${API_URL}/api/news/tags`);
  const data = await response.json();
  return data;
}

export { getTags };
