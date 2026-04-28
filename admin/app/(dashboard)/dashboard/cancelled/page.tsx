"use client";

import { useQuery } from "@tanstack/react-query";
import { generateTableId } from "@/lib/utils";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, Info, Calendar, Ban, FileX, Archive, ShieldAlert } from "lucide-react";
import { format } from "date-fns";

interface CancelledItem {
  id: string;
  title: string;
  type: string;
  status: string;
  date: string;
  reason: string;
  originalData: any;
}

const TYPE_ICONS: Record<string, any> = {
  Lead: <FileX className="w-4 h-4 text-red-500" />,
  Quotation: <Archive className="w-4 h-4 text-blue-500" />,
  Project: <Ban className="w-4 h-4 text-emerald-500" />,
  Ticket: <ShieldAlert className="w-4 h-4 text-purple-500" />,
};

const TYPE_BADGE_STYLE: Record<string, string> = {
  Lead: "bg-red-50 text-red-700 border-red-100 hover:bg-red-100/80",
  Quotation: "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100/80",
  Project: "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100/80",
  Ticket: "bg-purple-50 text-purple-700 border-purple-100 hover:bg-purple-100/80",
};

export default function CancelledPage() {
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<CancelledItem | null>(null);

  const { data: items, isLoading } = useQuery<CancelledItem[]>({
    queryKey: ["cancelled-items"],
    queryFn: async () => {
      const res = await fetch("/api/cancel");
      if (!res.ok) throw new Error("Failed to fetch cancelled items");
      return res.json();
    },
  });

  const filteredItems = items?.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.type.toLowerCase().includes(search.toLowerCase()) ||
    item.reason.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 px-4 md:px-10 animate-in fade-in duration-500 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cancelled & Closed Items</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Centralized view for all cancelled leads, quotations, projects, and closed tickets.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search items..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-semibold text-xs py-3 w-[80px]">ID</TableHead>
              <TableHead className="font-semibold text-xs py-3 w-[100px]">Type</TableHead>
              <TableHead className="font-semibold text-xs py-3">Title/Subject</TableHead>
              <TableHead className="font-semibold text-xs py-3">Closure Date</TableHead>
              <TableHead className="font-semibold text-xs py-3">Status</TableHead>
              <TableHead className="font-semibold text-xs py-3">Reason for Closure</TableHead>
              <TableHead className="font-semibold text-xs py-3 text-right pr-6">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  Loading data...
                </TableCell>
              </TableRow>
            ) : filteredItems?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  No items found.
                </TableCell>
              </TableRow>
            ) : (
              filteredItems?.map((item, index) => (
                <TableRow
                  key={item.id}
                  className="group hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedItem(item)}
                >
                  <TableCell className="font-mono text-xs font-semibold text-blue-600">{generateTableId("cancelled", index)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {TYPE_ICONS[item.type]}
                      <Badge className={TYPE_BADGE_STYLE[item.type]}>
                        {item.type}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium max-w-[250px] truncate">
                    {item.title}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.date ? format(new Date(item.date), "dd MMM yyyy") : "N/A"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {item.status}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[300px] truncate text-sm text-muted-foreground italic">
                    {item.reason}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Info className="w-4 h-4 inline-block text-slate-400 group-hover:text-slate-600 transition-colors" />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl">
              {selectedItem && TYPE_ICONS[selectedItem.type]}
              <span>{selectedItem?.type} Detail View</span>
            </DialogTitle>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background p-4 rounded-lg border border-border">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-sm font-semibold">{selectedItem.title}</p>
                </div>
                <div className="bg-background p-4 rounded-lg border border-border">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Type</p>
                  <Badge className={TYPE_BADGE_STYLE[selectedItem.type]}>{selectedItem.type}</Badge>
                </div>
                <div className="bg-background p-4 rounded-lg border border-border">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Date</p>
                  <p className="text-sm font-semibold">
                    {selectedItem.date ? format(new Date(selectedItem.date), "PPP p") : "N/A"}
                  </p>
                </div>
                <div className="bg-background p-4 rounded-lg border border-border">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Last Status</p>
                  <p className="text-sm font-semibold">{selectedItem.status}</p>
                </div>
              </div>

              <div className="bg-red-50 p-5 rounded-lg border border-border">
                <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Ban className="w-3 h-3" /> Closure / Cancellation Reason
                </p>
                <p className="text-sm text-red-800 leading-relaxed font-medium capitalize">
                  {selectedItem.reason}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}