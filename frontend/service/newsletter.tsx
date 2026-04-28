import { API_URL } from "@/constants/url";

async function getNewsLetterById(id: string) {
  const res = await fetch(`${API_URL}/api/newsletter/${id}`);
  const data = await res.json();
  return data?.newsLetter;
}

export { getNewsLetterById };
