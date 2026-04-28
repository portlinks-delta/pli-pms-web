"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState } from "react";

// ─── Types ───────────────────────────────────────────────
interface AdClickRow {
  _id: { adId: string; adName: string };
  totalClicks: number;
  lastClicked: string;
  uniqueUsers: (string | null)[];
}

interface AdViewRow {
  _id: { adId: string; adName: string };
  totalViews: number;
}

// ─── Skeleton ────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="rounded-xl border bg-muted/30 p-5 space-y-3 animate-pulse"
        >
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="h-7 w-1/4 rounded bg-muted" />
          <div className="h-3 w-1/2 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────
function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-dashed text-center gap-3">
      <div className="text-4xl opacity-30">📊</div>
      <p className="text-sm font-medium text-muted-foreground">
        No {label} recorded yet
      </p>
      <p className="text-xs text-muted-foreground/60 max-w-xs">
        Data will appear here once your ads start receiving {label}.
      </p>
    </div>
  );
}

// ─── Stat Badge ──────────────────────────────────────────
function StatBadge({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${color}`}
    >
      <span className="text-sm font-bold">{value}</span>
      <span className="opacity-70">{label}</span>
    </div>
  );
}

// ─── Clicks Grid ─────────────────────────────────────────
function ClicksGrid({ data }: { data: AdClickRow[] }) {
  if (!data.length) return <EmptyState label="clicks" />;

  const maxClicks = Math.max(...data.map((a) => a.totalClicks));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
      {data.map((ad) => {
        const pct = (ad.totalClicks / maxClicks) * 100;
        const guests = ad.uniqueUsers.filter((u) => u === null).length;
        const loggedIn = ad.uniqueUsers.filter(Boolean).length;

        return (
          <div
            key={ad._id.adId}
            className="group rounded-xl border bg-card hover:border-primary/30 hover:shadow-sm transition-all duration-200 p-5 flex flex-col gap-3"
          >
            {/* Name */}
            <p className="text-sm font-semibold leading-snug line-clamp-2 text-foreground">
              {ad._id.adName}
            </p>

            {/* Click count */}
            <div className="flex items-end justify-between">
              <div>
                <span className="text-3xl font-bold tabular-nums text-foreground">
                  {ad.totalClicks}
                </span>
                <span className="text-xs text-muted-foreground ml-1.5">
                  clicks
                </span>
              </div>
              <div className="flex gap-2">
                {loggedIn > 0 && (
                  <StatBadge
                    value={loggedIn}
                    label="users"
                    color="bg-indigo-500/10 text-indigo-500"
                  />
                )}
                {guests > 0 && (
                  <StatBadge
                    value={guests}
                    label="guests"
                    color="bg-muted text-muted-foreground"
                  />
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Last clicked */}
            <p className="text-xs text-muted-foreground">
              Last click:{" "}
              <span className="text-foreground/70">
                {format(new Date(ad.lastClicked), "dd MMM yyyy · h:mm a")}
              </span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Views Grid ──────────────────────────────────────────
function ViewsGrid({ data }: { data: AdViewRow[] }) {
  if (!data.length) return <EmptyState label="views" />;

  const maxViews = Math.max(...data.map((a) => a.totalViews));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {data.map((ad) => {
        const pct = (ad.totalViews / maxViews) * 100;

        return (
          <div
            key={ad._id.adId}
            className="group rounded-xl border bg-card hover:border-primary/30 hover:shadow-sm transition-all duration-200 p-5 flex flex-col gap-3"
          >
            <p className="text-sm font-semibold leading-snug line-clamp-2 text-foreground">
              {ad._id.adName}
            </p>

            <div>
              <span className="text-3xl font-bold tabular-nums text-foreground">
                {ad.totalViews}
              </span>
              <span className="text-xs text-muted-foreground ml-1.5">
                views
              </span>
            </div>

            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────
const TABS = ["Clicks", "Views"] as const;
type Tab = (typeof TABS)[number];

const OverviewAds = () => {
  const [tab, setTab] = useState<Tab>("Clicks");

  const { data: clicksData, isLoading: clicksLoading } = useQuery({
    queryKey: ["ads-click"],
    queryFn: async () => {
      const res = await fetch("/api/ads/click");
      return res.json();
    },
  });

  const { data: viewsData, isLoading: viewsLoading } = useQuery({
    queryKey: ["ads-view"],
    queryFn: async () => {
      const res = await fetch("/api/ads/view");
      return res.json();
    },
  });

  const clickRows: AdClickRow[] = clicksData?.byAd ?? [];
  const viewRows: AdViewRow[] = viewsData?.byAd ?? [];

  const totalClicks = clickRows.reduce((s, a) => s + a.totalClicks, 0);
  const totalViews = viewRows.reduce((s, a) => s + a.totalViews, 0);

  return (
    <section className="w-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ad Overview</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Performance across all active ads
          </p>
        </div>

        {/* Summary pills */}
        <div className="flex gap-2 mt-1">
          <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border bg-card">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-foreground font-bold">{totalClicks}</span>
            <span className="text-muted-foreground">clicks</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border bg-card">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-foreground font-bold">{totalViews}</span>
            <span className="text-muted-foreground">views</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted/50 rounded-lg w-fit mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150 cursor-pointer ${
              tab === t
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t}
            <span
              className={`ml-2 text-xs px-1.5 py-0.5 rounded-full font-bold ${
                tab === t
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {t === "Clicks" ? clickRows.length : viewRows.length}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "Clicks" &&
        (clicksLoading ? <Skeleton /> : <ClicksGrid data={clickRows} />)}
      {tab === "Views" &&
        (viewsLoading ? <Skeleton /> : <ViewsGrid data={viewRows} />)}
    </section>
  );
};

export default OverviewAds;
