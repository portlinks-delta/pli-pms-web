"use client";

import { apiClient, setAccessToken } from "@/lib/apiClient";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";

export type User = {
  userId: string;
  email: string;
  name?: string;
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

  async function refreshSession() {
    if (hasLoggedOut.current) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      // apiClient handles the 401 and silent refresh automatically
      const res = await apiClient("/api/auth/me");

      if (res.ok) {
        const data = await res.json();
        setSession(data.session ?? null);
      } else {
        setSession(null);
      }
    } catch (error) {
      console.error("Session refresh error:", error);
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    try {
      hasLoggedOut.current = true;

      const resp = await apiClient("/api/auth/logout", {
        method: "POST",
      });

      setSession(null);
      setAccessToken(null);

      const returnUrl = encodeURIComponent(pathname || "/");
      router.push(`/login?returnUrl=${returnUrl}`);
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      hasLoggedOut.current = false;
    }
  }

  useEffect(() => {
    // Listen for global logout events (e.g. from apiClient on refresh failure)
    const handleAuthLogout = () => {
      setSession(null);
      setAccessToken(null);
      router.push("/login");
    };

    window.addEventListener("auth:logout", handleAuthLogout);

    if (!initialSession) {
      refreshSession();
    } else {
      setIsLoading(false);
    }

    // Periodic check (optional with apiClient, but good for keeping tab synced)
    const interval = setInterval(refreshSession, 14 * 60 * 1000);

    return () => {
      window.removeEventListener("auth:logout", handleAuthLogout);
      clearInterval(interval);
    };
  }, []);

  return (
    <SessionContext.Provider
      value={{ session, setSession, refreshSession, logout, isLoading }}
    >
      {children}
    </SessionContext.Provider>
  );
}
