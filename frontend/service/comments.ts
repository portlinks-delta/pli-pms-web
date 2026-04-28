import { API_URL } from "@/constants/url";

async function getCommentsByTargetIdAndType(targetId: string, type: string) {
  const res = await fetch(`${API_URL}/api/comments/${targetId}/${type}`);

  const data = await res.json();
  return data?.comments;
}

export { getCommentsByTargetIdAndType };
