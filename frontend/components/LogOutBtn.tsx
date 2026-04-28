"use client";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { useSession } from "@/providers/SessionProvider";
import { IoIosLogOut } from "react-icons/io";

export default function LogoutButton() {
  const router = useRouter();
  const { setSession, logout } = useSession();

  const handleLogout = async () => {
    try {
      await logout();
      setSession(null);
      router.refresh();
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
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
