import user from "@/models/user";
import { getSession } from "./getSession";

export async function verifyPermission(permissionCode: string) {
  try {
    const session = await getSession();
    if (!session) {
      return { authorized: false, message: "Unauthorized: No session found" };
    }
    const foundUser = await user.findOne({ email: session?.email });
    if (foundUser.role === "admin" || foundUser.role === "manager") {
      return { authorized: true, message: "Authorized" };
    }
  } catch (error: any) {
    return {
      authorized: false,
      message: "Error occurred while verifying permission" + error.message,
    };
  }
}
