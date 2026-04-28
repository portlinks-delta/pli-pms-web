"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "./ui/card";
import {
  Users,
  Receipt,
  Activity,
  CreditCard,
  Settings,
} from "lucide-react";

async function fetchBusinessStats() {
  const res = await fetch("/api/dashboard/stats");
  if (!res.ok) throw new Error("Failed to load business stats");
  return res.json();
}

export default function BusinessStats() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["business-stats"],
    queryFn: fetchBusinessStats,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 p-4 md:p-6 pb-0">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse bg-muted h-24" />
        ))}
      </div>
    );
  }

  if (error) return null;

  const stats = [
    {
      title: "Total Client",
      value: data?.totalClients || 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "Total Bill",
      value: `₹${(data?.totalBill || 0).toLocaleString()}`,
      icon: Receipt,
      color: "text-emerald-600",
      bg: "bg-emerald-100 dark:bg-emerald-900/20",
    },
    {
      title: "Service Progress",
      value: data?.activeProjects || 0,
      icon: Activity,
      color: "text-amber-600",
      bg: "bg-amber-100 dark:bg-amber-900/20",
    },
    {
      title: "Total Payment Collection",
      value: `₹${(data?.totalPaymentCollection || 0).toLocaleString()}`,
      icon: CreditCard,
      color: "text-purple-600",
      bg: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "Label Config",
      value: data?.labelConfigs || 0,
      icon: Settings,
      color: "text-slate-600",
      bg: "bg-slate-100 dark:bg-slate-900/20",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 p-4 md:p-6 pb-0">
      {stats.map((stat, i) => (
        <Card key={i} className="overflow-hidden bg-background border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  {stat.value}
                </h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
            <div className="mt-4 h-1 w-full bg-muted rounded-full overflow-hidden">
              <div className={`h-full ${stat.bg.replace('/20', '')} opacity-40 w-2/3`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
