"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Users,
  Eye,
  UserPlus,
  Activity,
  TrendingUp,
  MapPin,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";

async function fetchAnalytics() {
  const res = await fetch("/api/analytics");
  if (!res.ok) throw new Error("Failed to load dashboard");
  return res.json();
}

export default function Analytics() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics"],
    queryFn: fetchAnalytics,
    staleTime: 1000 * 60,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">
              Error loading analytics: {(error as Error).message}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6 pt-0">
      {/* Stats Grid - Compact Row */}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-8">
        <StatCard
          title="Total Users"
          value={data?.overview?.totalUsers}
          icon={Users}
        />
        <StatCard
          title="Sessions"
          value={data?.overview?.sessions}
          icon={Activity}
        />
        <StatCard
          title="Page Views"
          value={data?.overview?.pageViews}
          icon={Eye}
        />
        <StatCard
          title="New Users"
          value={data?.overview?.newUsers}
          icon={UserPlus}
        />
        <Card className="col-span-4 py-3">
          <CardHeader className="">
            <CardTitle className="text-base">Device Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-3">
              {data.devices.map((d: any) => (
                <DeviceCard key={d.device} device={d.device} users={d.users} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Pages & Cities */}
      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="py-4">
          <CardHeader className="">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Top Pages</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {data.topPages.map((p: any, index: number) => (
              <Row
                key={p.page}
                label={p.page}
                value={p.views}
                rank={index + 1}
              />
            ))}
          </CardContent>
        </Card>

        <Card className="py-4">
          <CardHeader className="">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Top Cities</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {data.cities.map((c: any, index: number) => (
              <Row
                key={c.city}
                label={c.city}
                value={c.users}
                rank={index + 1}
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: any;
}) => (
  <Card className="overflow-hidden">
    <CardContent className="py-3">
      <div className="flex items-center flex-col justify-between">
        <div className="flex items-center gap-12 justify-between">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>
      <p className="text-2xl flex pt-6 justify-end font-bold tabular-nums">
        {value.toLocaleString()}
      </p>
    </CardContent>
  </Card>
);

const Row = ({
  label,
  value,
  rank,
}: {
  label: string;
  value: number;
  rank: number;
}) => (
  <div className="flex items-center justify-between rounded-md border bg-card px-3 py-2 text-sm transition-colors hover:bg-accent/50">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
        {rank}
      </div>
      <span className="truncate font-medium">{label}</span>
    </div>
    <span className="ml-2 shrink-0 font-semibold tabular-nums">
      {value.toLocaleString()}
    </span>
  </div>
);

const getDeviceIcon = (device: string) => {
  const deviceLower = device.toLowerCase();
  if (deviceLower.includes("mobile") || deviceLower.includes("phone"))
    return Smartphone;
  if (deviceLower.includes("tablet")) return Tablet;
  return Monitor;
};

const DeviceCard = ({ device, users }: { device: string; users: number }) => {
  const Icon = getDeviceIcon(device);

  return (
    <div className="flex items-center gap-3">
      <div className="rounded-md bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground capitalize">{device}</p>
        <p className="text-xl font-bold tabular-nums">
          {users.toLocaleString()}
        </p>
      </div>
    </div>
  );
};
