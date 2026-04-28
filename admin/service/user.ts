export default async function getAllUsers(params: any = {}) {
  const query = new URLSearchParams();
  
  if (params.page) query.append("page", params.page.toString());
  if (params.limit) query.append("limit", params.limit.toString());
  if (params.search) query.append("search", params.search);
  if (params.role) query.append("role", params.role);
  if (params.permission) query.append("permission", params.permission);

  const res = await fetch(`/api/users?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}
