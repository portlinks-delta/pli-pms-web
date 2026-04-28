"use client";

import { useState, useCallback, useEffect } from "react";

export interface SidebarStats {
  clients: number;
  leads: number;
  converted: number;
  quotations: number;
  tickets: number;
  inProgress: number;
  contacts: number;
  news: number;
  blogs: number;
  subscribers: number;
  uat: number;
  delivered: number;
  cancelled: number;
  projectFollowUps: number;
}

const INITIAL_STATS: SidebarStats = {
  clients: 0,
  leads: 0,
  converted: 0,
  quotations: 0,
  tickets: 0,
  contacts: 0,
  news: 0,
  blogs: 0,
  subscribers: 0,
  inProgress: 0,
  uat: 0,
  delivered: 0,
  cancelled: 0,
  projectFollowUps: 0,
};

export function useSidebarStats() {
  const [stats, setStats] = useState<SidebarStats>(INITIAL_STATS);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sidebar-stats");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SidebarStats = await res.json();
      setStats(data);
    } catch (err: any) {
      console.error("Failed to fetch sidebar stats:", err);
      setError(err?.message ?? "Failed to fetch");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    // Re-fetch when a sidebar-update event is dispatched (e.g., from Label Config page)
    const handleUpdate = () => fetchStats();
    window.addEventListener("sidebar-update", handleUpdate);
    return () => window.removeEventListener("sidebar-update", handleUpdate);
  }, [fetchStats]);

  return { stats, isLoading, error, refetch: fetchStats };
}
