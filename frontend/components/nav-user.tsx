"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";
import LogoutButton from "./LogOutBtn";
import Link from "next/link";
import { useSession } from "@/providers/SessionProvider";

interface UserTypes {
  session: {
    userId: string;
    email: string;
    name?: string;
    role: string;
  } | null;
}

export function NavUser() {
  const session = useSession();
  if (!session) return null;
  const data = session?.session;
  const initials =
    data?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() ||
    data?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex items-center gap-3 px-2 py-2">
        <div className="flex flex-col flex-1 text-left">
          <span className="truncate font-medium text-sm">
            {data?.name || "User"}
          </span>

          <span className="truncate text-xs opacity-70">
            {data?.email || ""}
          </span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="cursor-pointer">
              <Avatar className="border border-zinc-400 h-9 w-9 rounded-full">
                <AvatarFallback className="text-lg font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={6}
            className="min-w-60 z-[100] rounded-xl p-1"
          >
            <DropdownMenuLabel className="px-3 py-2">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9 rounded-lg">
                  <AvatarFallback className="text-lg font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col text-sm">
                  <span className="font-medium">{data?.name || "User"}</span>

                  <span className="text-xs opacity-70">{data?.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem asChild className="my-2">
              <Link href="/notes">Notes</Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className="p-0" variant="destructive">
              {data && <LogoutButton />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
