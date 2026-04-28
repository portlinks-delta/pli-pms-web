import { API_URL } from "@/constants/url";

async function getLoginLogs() {
  const res = await fetch(`${API_URL}/api/monitor-activity`);
  const data = await res.json();
  return data;
}

export { getLoginLogs };
