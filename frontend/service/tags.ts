import { API_URL } from "@/constants/url";

async function getTags() {
  const response = await fetch(`/api/news/tags`);
  const data = await response.json();
}

export { getTags };
