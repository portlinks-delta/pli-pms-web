// service/user.ts
export default async function getAllUsers({
  currentPage,
  limit,
  role,                 // new parameter
}: {
  currentPage: number;
  limit: number;
  role?: string;
}) {
  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(limit),
  });
  if (role) params.append("role", role);   // pass role name as query param

  const res = await fetch(`/api/roles?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch roles");
  return res.json();
}