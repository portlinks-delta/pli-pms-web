"use client";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { useSession } from "@/providers/SessionProvider";
import { IoIosLogOut } from "react-icons/io";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const { logout } = useSession();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logout successful!");
      router.refresh();
      router.push("/admin-login");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed!");
    }
  };

  return (
    <Button
      className="text-sm w-full"
      variant={"destructive"}
      onClick={handleLogout}
    >
      Logout <IoIosLogOut />
    </Button>
  );
}
