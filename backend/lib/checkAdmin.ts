const admin = process.env.NEXT_PUBLIC_ADMIN_GMAIL!;

export function checkAdmin(currentUserEmail: string) {
  return currentUserEmail === admin?.toString();
}
