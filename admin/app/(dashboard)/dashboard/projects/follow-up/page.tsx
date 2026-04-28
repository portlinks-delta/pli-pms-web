"use client";

import { generateTableId } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Search,
  Calendar,
  Pencil,
  Trash2,
  Filter,
  Plus,
  Eye,
  ChevronsUpDown,
  Check,
  Phone,
  User,
  FileText,
  Briefcase,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

// --- API Helpers ---
const fetchFollowUps = async (type: string) => {
  const res = await fetch(`/api/follow-up?type=${type}`);
  if (!res.ok) throw new Error("Failed to fetch follow-ups");
  return res.json();
};

export default function FollowUpPage() {
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState("all");
  const [search, setSearch] = useState("");
  const [editingFollowUp, setEditingFollowUp] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [openComboBox, setOpenComboBox] = useState(false);
  const [viewingClientFollowUps, setViewingClientFollowUps] = useState<any[] | null>(null);
  const [detailTab, setDetailTab] = useState("leads"); // NEW tab state

  const [newFollowUp, setNewFollowUp] = useState<any>({
    parentId: "",
    parentType: "Lead",
    remarks: "",
    outcome: "Pending",
    nextFollowUpDate: "",
    status: "",
  });

  // Queries
  const { data: followUps, isLoading } = useQuery({
    queryKey: ["follow-ups", filterType],
    queryFn: () => fetchFollowUps(filterType),
  });

  const { data: targets } = useQuery({
    queryKey: ["follow-up-targets"],
    queryFn: async () => {
      const res = await fetch("/api/follow-up/targets");
      if (!res.ok) throw new Error("Failed to fetch targets");
      return res.json();
    },
    enabled: isAdding || !!editingFollowUp,
  });

  // Mutations
  const updateMutation = useMutation({
    mutationFn: async (updatedData: any) => {
      const res = await fetch("/api/follow-up", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["follow-ups"] });
      setEditingFollowUp(null);
      toast.success("Follow-up updated successfully");
      setViewingClientFollowUps(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/follow-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Creation failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["follow-ups"] });
      setIsAdding(false);
      setNewFollowUp({
        parentId: "",
        parentType: "Lead",
        remarks: "",
        outcome: "Pending",
        nextFollowUpDate: "",
        status: "",
      });
      toast.success("Follow-up created successfully");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (params: { id: string; parentId: string; parentType: string }) => {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`/api/follow-up?${query}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["follow-ups"] });
      setDeleteConfirm(null);
      setViewingClientFollowUps(null);
      toast.success("Follow-up deleted successfully");
    },
    onError: (error: any) => toast.error(error.message),
  });

  // --- Data Grouping ---
  const filteredFollowUps = followUps?.filter((f: any) => {
    const clientName = f.client?.companyName || f.client?.Company_Name || "";
    const remarks = f.remarks || "";
    return (
      clientName.toLowerCase().includes(search.toLowerCase()) ||
      remarks.toLowerCase().includes(search.toLowerCase())
    );
  });

  const groupedByClient = (filteredFollowUps || []).reduce((acc: any, f: any) => {
    const clientId = f.client?._id || "Unknown";
    const clientName = f.client?.companyName || f.client?.Company_Name || "N/A";
    const contact = f.client?.contactNumber || "N/A";

    if (!acc[clientId]) {
      acc[clientId] = {
        id: clientId,
        name: clientName,
        contact: contact,
        followUps: [],
        nextFollowUp: null,
        pendingOutcomes: 0,
        leads: 0,
        quotations: 0,
        projects: 0,
        leadNames: [] as string[],
        quotationNames: [] as string[],
      };
    }

    acc[clientId].followUps.push(f);
    if (f.outcome === "Pending") acc[clientId].pendingOutcomes += 1;
    if (f.parentType === "Lead") {
      acc[clientId].leads += 1;
      const leadName = f.product || f.leadName || f.name || null;
      if (leadName && !acc[clientId].leadNames.includes(leadName)) {
        acc[clientId].leadNames.push(leadName);
      }
    }
    if (f.parentType === "Quotation") {
      acc[clientId].quotations += 1;
      const quotationName = f.product || f.quotationName || f.name || null;
      if (quotationName && !acc[clientId].quotationNames.includes(quotationName)) {
        acc[clientId].quotationNames.push(quotationName);
      }
    }
    if (f.parentType === "Project") acc[clientId].projects += 1;

    if (f.nextFollowUpDate) {
      const currentNext = acc[clientId].nextFollowUp ? new Date(acc[clientId].nextFollowUp) : null;
      const fDate = new Date(f.nextFollowUpDate);
      if (!currentNext || fDate < currentNext) {
        acc[clientId].nextFollowUp = f.nextFollowUpDate;
      }
    }
    return acc;
  }, {});

  const clientGroups = Object.values(groupedByClient);

  // --- Helper Styles ---
  const getOutcomeStyle = (outcome: string) => {
    switch (outcome) {
      case "Converted": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Cancelled": return "bg-red-50 text-red-700 border-red-200";
      case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
      default: return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getStatusOptions = (type: string) => {
    switch (type) {
      case "Lead": return ["New", "In Progress", "Converted", "Cancelled"];
      case "Quotation": return ["Sent", "Follow-up", "Approved", "Converted", "Cancelled"];
      case "Project": return ["Active", "On Hold", "Closed"];
      default: return [];
    }
  };

  const selectedTarget = targets?.find((t: any) => t.id === newFollowUp.parentId);

  // --- Detail Tabs Logic ---
  const detailTabs = (() => {
    if (!viewingClientFollowUps) return [];
    const leadCount = viewingClientFollowUps.filter(f => f.parentType === "Lead").length;
    const quotationCount = viewingClientFollowUps.filter(f => f.parentType === "Quotation").length;
    const projectCount = viewingClientFollowUps.filter(f => f.parentType === "Project").length;
    const tabs: { label: string; value: string; count: number }[] = [
      // { label: "Leads", value: "leads", count: viewingClientFollowUps.length },
    ];
    if (leadCount > 0) tabs.push({ label: "Leads", value: "lead", count: leadCount });
    if (quotationCount > 0) tabs.push({ label: "Quotations", value: "quotation", count: quotationCount });
    if (projectCount > 0) tabs.push({ label: "Projects", value: "project", count: projectCount });
    return tabs;
  })();

  const filteredDetailFollowUps = viewingClientFollowUps?.filter(f => {
    return f.parentType.toLowerCase() === detailTab;
  });

  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 tracking-tight">
            <span className="p-1.5 bg-primary/10 text-primary rounded-md">
              <FileText className="w-5 h-5" />
            </span>
            Follow‑ups
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage client follow‑ups, track outcomes, and schedule next actions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setIsAdding(true)} size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" /> New Follow‑up
          </Button>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search client or remarks..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[130px] h-9">
              <Filter className="h-4 w-4 mr-1" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Targets</SelectItem>
              <SelectItem value="lead">Leads Only</SelectItem>
              <SelectItem value="quotation">Quotations Only</SelectItem>
              <SelectItem value="project">Projects Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-bold text-xs py-3">ID</TableHead>
              <TableHead className="font-bold text-xs py-3">Client</TableHead>
              <TableHead className="font-bold text-xs py-3 text-center">Total</TableHead>
              <TableHead className="font-bold text-xs py-3 text-center">Leads</TableHead>
              <TableHead className="font-bold text-xs py-3 text-center">Quotes</TableHead>
              <TableHead className="font-bold text-xs py-3">Contact</TableHead>
              <TableHead className="font-bold text-xs py-3">Next Follow‑up</TableHead>
              <TableHead className="font-bold text-xs py-3 text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : clientGroups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  No clients with follow‑ups found.
                </TableCell>
              </TableRow>
            ) : (
              clientGroups.map((group: any, idx: number) => (
                <TableRow key={group.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-xs font-semibold text-blue-600">
                    {generateTableId("follow-up", idx)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{group.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="text-xs font-mono">
                      {group.followUps.length}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">
                    {group.leads || "-"}
                  </TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">
                    {group.quotations || "-"}
                  </TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">
                    {group.contact}
                  </TableCell>
                  <TableCell>
                    {group.nextFollowUp ? (
                      <div className="flex items-center gap-1.5 text-sm">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-medium">
                          {format(new Date(group.nextFollowUp), "dd MMM yyyy")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                      onClick={() => {
                        setViewingClientFollowUps(group.followUps);
                        setDetailTab("all"); // reset tab on open
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Detailed Follow‑ups Dialog (per client) – NOW WITH TABS */}
      <Dialog
        open={!!viewingClientFollowUps}
        onOpenChange={(open) => {
          if (!open) {
            setViewingClientFollowUps(null);
            setDetailTab("leads");
          }
        }}
      >
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col p-0 gap-0">
          <DialogHeader className="p-5 pb-3 border-b">
            <DialogTitle className="text-xl font-semibold flex items-center justify-between">
              <span>
                {viewingClientFollowUps && viewingClientFollowUps.length > 0
                  ? viewingClientFollowUps[0].client?.companyName ||
                  viewingClientFollowUps[0].client?.Company_Name
                  : "Client Details"}
              </span>
              <Badge variant="outline" className="text-xs">
                {viewingClientFollowUps?.length} logs
              </Badge>
            </DialogTitle>

            {/* Tab bar */}
            <div className="flex gap-1 mt-3">
              {detailTabs.map((tab) => (
                <Button
                  key={tab.value}
                  size="sm"
                  variant={detailTab === tab.value ? "default" : "outline"}
                  className="h-7 px-3 text-xs font-medium"
                  onClick={() => setDetailTab(tab.value)}
                >
                  {tab.label}
                  <Badge
                    variant="secondary"
                    className="ml-1.5 h-4 px-1 text-[10px] font-mono"
                  >
                    {tab.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-5 bg-muted/20">
            {!filteredDetailFollowUps || filteredDetailFollowUps.length === 0 ? (
              <div className="text-center text-muted-foreground py-12 text-sm">
                No follow‑ups for this category.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDetailFollowUps.map((f: any, idx: number) => (
                  <div key={f._id || idx} className="bg-card border rounded-lg p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-bold px-2 py-0.5 ${f.parentType === "Lead"
                              ? "border-red-200 bg-red-50 text-red-600"
                              : f.parentType === "Quotation"
                                ? "border-blue-200 bg-blue-50 text-blue-600"
                                : "border-emerald-200 bg-emerald-50 text-emerald-600"
                              }`}
                          >
                            {f.parentType}
                          </Badge>
                          <span className="text-sm font-medium">{f.product || "No Product"}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            #{f._id?.slice(-6).toUpperCase()}
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground">{f.remarks}</p>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>
                            Logged:{" "}
                            {f.followup_Date
                              ? format(new Date(f.followup_Date), "dd MMM yyyy")
                              : "N/A"}
                          </span>
                          {f.nextFollowUpDate && (
                            <span className="flex items-center gap-1 text-primary">
                              <Calendar className="h-3 w-3" />
                              Next: {format(new Date(f.nextFollowUpDate), "dd MMM yyyy")}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getOutcomeStyle(
                            f.outcome
                          )}`}
                        >
                          {f.outcome}
                        </Badge>

                        <Select
                          defaultValue={
                            f.status || f.leadStatus || f.quotationStatus || f.pipelineStatus
                          }
                          onValueChange={(status) =>
                            updateMutation.mutate({
                              followUpId: f._id,
                              parentId: f.parentId,
                              parentType: f.parentType,
                              remarks: f.remarks,
                              outcome: f.outcome,
                              status,
                            })
                          }
                        >
                          <SelectTrigger className="w-28 h-7 text-xs">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                          <SelectContent>
                            {getStatusOptions(f.parentType).map((s) => (
                              <SelectItem key={s} value={s} className="text-xs">
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingFollowUp(f)}
                          className="h-7 w-7 p-0"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirm(f)}
                          className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="p-3 border-t">
            <Button variant="outline" onClick={() => setViewingClientFollowUps(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Follow‑up Dialog */}
      <Dialog open={!!editingFollowUp} onOpenChange={(open) => !open && setEditingFollowUp(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Follow‑up</DialogTitle>
          </DialogHeader>
          {editingFollowUp && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase text-slate-500">Parent Type</Label>
                  <Input value={editingFollowUp.parentType} disabled className="h-8 text-sm bg-muted" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase text-slate-500">Date</Label>
                  <Input
                    value={editingFollowUp.followup_Date ? format(new Date(editingFollowUp.followup_Date), "yyyy-MM-dd") : ""}
                    disabled
                    type="date"
                    className="h-8 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase text-slate-500">Outcome</Label>
                  <Select
                    value={editingFollowUp.outcome}
                    onValueChange={(v) => setEditingFollowUp({ ...editingFollowUp, outcome: v })}
                  >
                    <SelectTrigger className="w-full h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Converted">Converted</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold uppercase text-slate-500">Next Follow‑up</Label>
                  <Input
                    type="date"
                    className="h-8 text-sm"
                    value={editingFollowUp.nextFollowUpDate ? format(new Date(editingFollowUp.nextFollowUpDate), "yyyy-MM-dd") : ""}
                    onChange={(e) => setEditingFollowUp({ ...editingFollowUp, nextFollowUpDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">Status</Label>
                <Select
                  value={editingFollowUp.status || editingFollowUp.leadStatus || editingFollowUp.quotationStatus || editingFollowUp.pipelineStatus || ""}
                  onValueChange={(v) => setEditingFollowUp({ ...editingFollowUp, status: v })}
                >
                  <SelectTrigger className="w-full h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getStatusOptions(editingFollowUp.parentType).map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">Remarks</Label>
                <Textarea
                  placeholder="Remarks..."
                  rows={3}
                  className="text-sm"
                  value={editingFollowUp.remarks}
                  onChange={(e) => setEditingFollowUp({ ...editingFollowUp, remarks: e.target.value })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingFollowUp(null)}>Cancel</Button>
            <Button
              onClick={() =>
                updateMutation.mutate({
                  followUpId: editingFollowUp._id,
                  parentId: editingFollowUp.parentId,
                  parentType: editingFollowUp.parentType,
                  remarks: editingFollowUp.remarks,
                  outcome: editingFollowUp.outcome,
                  nextFollowUpDate: editingFollowUp.nextFollowUpDate,
                  status: editingFollowUp.status,
                })
              }
            >
              {updateMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Follow‑up Dialog */}
      <Dialog open={isAdding} onOpenChange={setIsAdding}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Follow‑up</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">Target Type</Label>
                <Select
                  value={newFollowUp.parentType}
                  onValueChange={(v) =>
                    setNewFollowUp({ ...newFollowUp, parentType: v, parentId: "", status: "" })
                  }
                >
                  <SelectTrigger className="w-full h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Lead">Lead</SelectItem>
                    <SelectItem value="Quotation">Quotation</SelectItem>
                    <SelectItem value="Project">Project</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">
                  Select {newFollowUp.parentType}
                </Label>
                <Popover open={openComboBox} onOpenChange={setOpenComboBox}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between h-9 text-sm font-normal"
                      disabled={!targets || targets.length === 0}
                    >
                      {selectedTarget ? (
                        <span className="truncate">
                          {selectedTarget.client?.companyName || selectedTarget.client?.Company_Name}
                        </span>
                      ) : (
                        "Search client..."
                      )}
                      <ChevronsUpDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0">
                    <Command>
                      <CommandInput placeholder="Search client..." className="h-8" />
                      <CommandList>
                        <CommandEmpty>No results.</CommandEmpty>
                        <CommandGroup>
                          {targets
                            ?.filter((t: any) => t.type === newFollowUp.parentType)
                            .map((t: any) => (
                              <CommandItem
                                key={t.id}
                                value={`${t.client?.companyName || t.client?.Company_Name || ""} ${t.product || ""}`}
                                onSelect={() => {
                                  setNewFollowUp({
                                    ...newFollowUp,
                                    parentId: t.id,
                                    status: t.status || "",
                                  });
                                  setOpenComboBox(false);
                                }}
                                className="text-sm"
                              >
                                <span className="truncate">
                                  {t.client?.companyName || t.client?.Company_Name}
                                </span>
                                {newFollowUp.parentId === t.id && (
                                  <Check className="ml-auto h-3 w-3" />
                                )}
                              </CommandItem>
                            ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">Outcome</Label>
                <Select
                  value={newFollowUp.outcome}
                  onValueChange={(v) => setNewFollowUp({ ...newFollowUp, outcome: v })}
                >
                  <SelectTrigger className="w-full h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Converted">Converted</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold uppercase text-slate-500">Next Follow‑up</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={newFollowUp.nextFollowUpDate}
                  onChange={(e) =>
                    setNewFollowUp({ ...newFollowUp, nextFollowUpDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold uppercase text-slate-500">Status</Label>
              <Select
                value={newFollowUp.status}
                onValueChange={(v) => setNewFollowUp({ ...newFollowUp, status: v })}
              >
                <SelectTrigger className="w-full h-9 text-sm">
                  <SelectValue placeholder="Update status" />
                </SelectTrigger>
                <SelectContent>
                  {getStatusOptions(newFollowUp.parentType).map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold uppercase text-slate-500">Remarks</Label>
              <Textarea
                placeholder="Enter remarks..."
                rows={3}
                className="text-sm resize-none"
                value={newFollowUp.remarks}
                onChange={(e) => setNewFollowUp({ ...newFollowUp, remarks: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button
              disabled={createMutation.isPending || !newFollowUp.parentId || !newFollowUp.remarks}
              onClick={() => createMutation.mutate(newFollowUp)}
            >
              {createMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-destructive">Delete Follow‑up?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. The follow‑up will be permanently removed.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteMutation.mutate({
                  id: deleteConfirm._id,
                  parentId: deleteConfirm.parentId,
                  parentType: deleteConfirm.parentType,
                })
              }
            >
              {deleteMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}