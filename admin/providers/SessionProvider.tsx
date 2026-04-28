"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { apiClient } from "@/lib/apiClient";
import { useRouter, usePathname } from "next/navigation";

export type User = {
  userId: string;
  email: string;
  name: string;
  role: string;
} | null;

type SessionContextType = {
  session: User;
  setSession: React.Dispatch<React.SetStateAction<User>>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
};

export const SessionContext = createContext<SessionContextType | null>(null);

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

export default function SessionProvider({
  children,
  initialSession,
}: {
  children: React.ReactNode;
  initialSession?: User;
}) {
  const [session, setSession] = useState<User>(initialSession || null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const hasLoggedOut = useRef(false);
  const triggerLogout = () => { setSession(null); router.push("/admin-login"); };

  async function refreshSession() {
    if (hasLoggedOut.current) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await apiClient('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        // enforce admin role
        if (data.session?.role !== 'admin') {
          triggerLogout();
          return;
        }
        setSession(data.session ?? null);
      } else {
        setSession(null);
      }
    } catch (error) {
      console.error('Admin session refresh error:', error);
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    try {
      hasLoggedOut.current = true;

      const resp = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Logout failed");

      setSession(null);

      const returnUrl = encodeURIComponent(pathname);
      router.push(`/login?redirect=${returnUrl}`);
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      hasLoggedOut.current = false;
    }
  }

  useEffect(() => {
    if (!initialSession) {
      refreshSession();
    } else {
      setIsLoading(false);
    }

    const interval = setInterval(refreshSession, 14 * 60 * 1000); // 14 minutes
    return () => clearInterval(interval);
  }, []);

  // Client-side authentication guard
  useEffect(() => {
    if (!isLoading && (!session || session.role !== "admin") && !pathname.includes("/admin-login")) {
      const returnUrl = encodeURIComponent(pathname + (window.location.search || ""));
      router.push(`/admin-login?redirect=${returnUrl}`);
    }
  }, [isLoading, session, pathname, router]);

  return (
    <SessionContext.Provider
      value={{ session, setSession, refreshSession, logout, isLoading }}
    >
      {children}
    </SessionContext.Provider>
  );
}
