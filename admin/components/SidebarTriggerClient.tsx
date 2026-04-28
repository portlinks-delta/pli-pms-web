"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSession } from "@/providers/SessionProvider";

export default function SidebarTriggerClient() {
  const { session } = useSession();
  if (!session) return null;

  return <SidebarTrigger className="mx-5 my-3" />;
}
