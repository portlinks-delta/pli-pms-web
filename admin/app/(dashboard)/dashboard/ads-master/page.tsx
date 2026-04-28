"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Pencil,
  Trash2,
  Plus,
  Loader2,
  Eye,
  MousePointerClick,
  TrendingUp,
  LayoutDashboard,
  Image as ImageIcon,
  Search,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface Ad {
  _id: string;
  text: string;
  description?: string;
  images?: string[];
  cta: string;
  ctaUrl: string;
  targetPage: string[];
  placement: "sidebar" | "inBetween" | "header" | "footer" | "popup";
  isActive: boolean;
  scheduledFor: Date | null;
  expiresAt: Date | null;
  popupTrigger: "onLoad" | "onRefresh" | "timeBased" | null;
  popupDelay: number | null;
  popupFrequency: number | null;
  priority: number;
  displayDuration: number | null;
  createdAt: Date;
  updatedAt: Date;
  clicks: number;
  views: number;
}

const fetchAds = async (): Promise<Ad[]> => {
  const res = await fetch("/api/ads", {
    method: "GET",
    credentials: "include",
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch ads");
  return data.adsList || data || [];
};

const formatDate = (date: Date | null | string) => {
  if (!date) return <span className="text-muted-foreground/40">—</span>;
  return new Date(date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatMs = (ms: number | null) => {
  if (ms === null || ms === undefined)
    return <span className="text-muted-foreground/40">—</span>;
  if (ms >= 60_000) return `${(ms / 60_000).toFixed(1)}m`;
  if (ms >= 1_000) return `${(ms / 1_000).toFixed(1)}s`;
  return `${ms}ms`;
};

// ─── Badge colours ────────────────────────────────────────────────────────────

const placementColors: Record<string, string> = {
  sidebar: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  inBetween:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  header:
    "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  footer: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  popup: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
};

const triggerColors: Record<string, string> = {
  onLoad:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  onRefresh:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  timeBased:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
};

const formatFrequency = (
  frequency: number | null,
  trigger: Ad["popupTrigger"],
) => {
  if (frequency === null || frequency === undefined)
    return <span className="text-muted-foreground/40">—</span>;
  if (trigger === "timeBased") return formatMs(frequency);
  return (
    <span>
      Every <strong>{frequency}</strong> load{frequency !== 1 ? "s" : ""}
    </span>
  );
};

const Pill = ({ label, className }: { label: string; className: string }) => (
  <span
    className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full capitalize whitespace-nowrap ${className}`}
  >
    {label}
  </span>
);

// ─── Stat Chip ────────────────────────────────────────────────────────────────

const StatChip = ({
  icon: Icon,
  value,
  label,
  iconClass,
}: {
  icon: React.ElementType;
  value: number;
  label: string;
  iconClass: string;
}) => (
  <TooltipProvider delayDuration={200}>
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-muted/50 hover:bg-muted transition-colors cursor-default">
          <Icon className={`w-3.5 h-3.5 ${iconClass}`} />
          <span className="text-sm font-semibold tabular-nums">
            {value.toLocaleString()}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        {value.toLocaleString()} {label}
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const AdsMaster = () => {
  const queryClient = useQueryClient();
  const { data: ads = [], isLoading: loading } = useQuery({
    queryKey: ["ads-list"],
    queryFn: fetchAds,
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filteredAds = ads.filter((ad) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      ad.text?.toLowerCase().includes(s) ||
      ad.description?.toLowerCase().includes(s) ||
      ad.placement?.toLowerCase().includes(s)
    );
  });

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/ads/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        toast.success("Ad deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["ads-list"] });
      } else {
        toast.error(
          typeof data.message === "string"
            ? data.message
            : "Failed to delete ad",
        );
      }
    } catch {
      toast.error("Failed to delete ad");
    } finally {
      setDeletingId(null);
    }
  };

  const COLS = 15;

  return (
    <div className="p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ads Master</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage and monitor your advertisements across the platform
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search ads..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <a href="/dashboard/ads-master/create">
            <Button size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" />
              New Ad
            </Button>
          </a>
        </div>
      </div>
      {/* ── Table ── */}
      <div className="rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="min-w-[10px] pl-5 font-semibold">
                  Sr. No
                </TableHead>
                <TableHead className="min-w-[160px] font-semibold">
                  Title
                </TableHead>
                <TableHead className="min-w-[180px] font-semibold">
                  Description
                </TableHead>
                {/* Stats */}
                <TableHead className="min-w-[100px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-sky-500" />
                    Views
                  </div>
                </TableHead>
                <TableHead className="min-w-[100px] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <MousePointerClick className="w-3.5 h-3.5 text-violet-500" />
                    Clicks
                  </div>
                </TableHead>
                <TableHead className="min-w-[90px] font-semibold">
                  Image
                </TableHead>
                <TableHead className="min-w-[100px] font-semibold">
                  CTA
                </TableHead>
                <TableHead className="min-w-[160px] font-semibold">
                  CTA URL
                </TableHead>
                <TableHead className="min-w-[120px] font-semibold">
                  Target Page
                </TableHead>
                <TableHead className="min-w-[110px] font-semibold">
                  Placement
                </TableHead>
                <TableHead className="min-w-[80px] font-semibold">
                  Status
                </TableHead>
                <TableHead className="min-w-[150px] font-semibold">
                  Scheduled
                </TableHead>
                <TableHead className="min-w-[150px] font-semibold">
                  Expires
                </TableHead>
                <TableHead className="min-w-[120px] font-semibold">
                  Trigger
                </TableHead>
                <TableHead className="min-w-[110px] font-semibold">
                  Delay
                </TableHead>
                <TableHead className="min-w-[130px] font-semibold">
                  Frequency
                </TableHead>
                <TableHead className="min-w-[130px] font-semibold">
                  Duration
                </TableHead>
                <TableHead className="text-right min-w-[90px] font-semibold sticky right-0 bg-muted/60 shadow-[-4px_0_8px_rgba(0,0,0,0.06)]">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={COLS} className="text-center py-20">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-sm">Loading advertisements…</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredAds.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLS} className="text-center py-20">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          No advertisements yet
                        </p>
                        <p className="text-xs mt-0.5">
                          Click &quot;New Ad&quot; to create your first one.
                        </p>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAds.map((ad, idx) => (
                  <TableRow key={ad._id} className="hover:bg-muted/30 group">
                    {/* Title */}
                    <TableCell className="max-w-[10px] pl-5 font-medium whitespace-nowrap">
                      {idx + 1}
                    </TableCell>
                    <TableCell className="font-medium whitespace-nowrap">
                      {ad.text}
                    </TableCell>
                    {/* Description */}
                    <TableCell className="max-w-[180px] text-sm text-muted-foreground">
                      <span className="line-clamp-2">
                        {ad.description || "—"}
                      </span>
                    </TableCell>
                    {/* Views */}
                    <TableCell>
                      <StatChip
                        icon={Eye}
                        value={ad.views ?? 0}
                        label="views"
                        iconClass="text-sky-500"
                      />
                    </TableCell>
                    {/* Clicks */}
                    <TableCell>
                      <StatChip
                        icon={MousePointerClick}
                        value={ad.clicks ?? 0}
                        label="clicks"
                        iconClass="text-violet-500"
                      />
                    </TableCell>
                    {/* Image */}
                    <TableCell>
                      {ad.images?.[0] ? (
                        <div className="w-14 h-9 rounded overflow-hidden border bg-muted">
                          <img
                            src={`/api/upload/${ad.images[0]}`}
                            alt={ad.text}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-9 rounded border bg-muted flex items-center justify-center">
                          <ImageIcon className="w-3.5 h-3.5 text-muted-foreground/40" />
                        </div>
                      )}
                    </TableCell>
                    {/* CTA */}
                    <TableCell>
                      <span className="text-sm font-medium">{ad.cta}</span>
                    </TableCell>
                    {/* CTA URL */}
                    <TableCell className="max-w-[160px]">
                      {ad.ctaUrl ? (
                        <a
                          href={ad.ctaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-xs truncate block"
                          title={ad.ctaUrl}
                        >
                          {ad.ctaUrl}
                        </a>
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    {/* Target Page */}
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {ad.targetPage?.map((page) => (
                          <Badge
                            key={page}
                            variant="secondary"
                            className="capitalize text-xs"
                          >
                            {page}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    {/* Placement */}
                    <TableCell>
                      <Pill
                        label={ad.placement}
                        className={
                          placementColors[ad.placement] ??
                          "bg-gray-100 text-gray-700"
                        }
                      />
                    </TableCell>
                    {/* Status */}
                    <TableCell>
                      <Badge
                        variant={ad.isActive ? "default" : "outline"}
                        className={
                          ad.isActive
                            ? "bg-emerald-500 hover:bg-emerald-500 text-white border-0"
                            : ""
                        }
                      >
                        {ad.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    {/* Scheduled */}
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(ad.scheduledFor)}
                    </TableCell>
                    {/* Expires */}
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(ad.expiresAt)}
                    </TableCell>
                    {/* Trigger */}
                    <TableCell>
                      {ad.popupTrigger ? (
                        <Pill
                          label={ad.popupTrigger}
                          className={
                            triggerColors[ad.popupTrigger] ??
                            "bg-gray-100 text-gray-700"
                          }
                        />
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    {/* Delay */}
                    <TableCell className="text-sm font-mono whitespace-nowrap text-muted-foreground">
                      {ad.placement === "popup" ? (
                        formatMs(ad.popupDelay)
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    {/* Frequency */}
                    <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                      {ad.placement === "popup" ? (
                        formatFrequency(ad.popupFrequency, ad.popupTrigger)
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                    {/* Duration */}
                    <TableCell className="text-sm font-mono whitespace-nowrap text-muted-foreground">
                      {formatMs(ad.displayDuration)}
                    </TableCell>
                    {/* Actions */}
                    <TableCell className="text-right sticky right-0 bg-background group-hover:bg-muted/30 shadow-[-4px_0_8px_rgba(0,0,0,0.06)] transition-colors">
                      <div className="flex justify-end gap-1">
                        <TooltipProvider delayDuration={200}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <a href={`/dashboard/ads-master/${ad._id}/edit`}>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                              </a>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              Edit
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>

                        <TooltipProvider delayDuration={200}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                                onClick={() => handleDelete(ad._id)}
                                disabled={deletingId === ad._id}
                              >
                                {deletingId === ad._id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs">
                              Delete
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default AdsMaster;
