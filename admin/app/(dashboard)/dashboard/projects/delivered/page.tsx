"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, Fragment } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  PackageCheck, Loader2, Search, CalendarCheck, Info, Edit3, CircleDollarSign
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { generateTableId } from "@/lib/utils";
import { HoldProjectModal } from "@/components/projects/HoldProjectModal";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { format } from "date-fns";

const PIX_STATUS_STYLE: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-600 border-emerald-200",
  "On Hold": "bg-orange-50 text-orange-600 border-orange-200",
  Closed: "bg-red-50 text-red-600 border-red-200",
};

const BILLING_STATUS_STYLE: Record<string, string> = {
  "Working On": "bg-gray-50 text-gray-600 border-gray-200",
  "Invoice Generated": "bg-blue-50 text-blue-600 border-blue-200",
  "Given to Client": "bg-indigo-50 text-indigo-600 border-indigo-200",
  "Receiving": "bg-purple-50 text-purple-600 border-purple-200",
  "Under Process": "bg-amber-50 text-amber-600 border-amber-200",
};

const PAYMENT_STATUS_STYLE: Record<string, string> = {
  "Pending": "bg-slate-50 text-slate-600 border-slate-200",
  "Awaiting Payment": "bg-blue-50 text-blue-600 border-blue-200",
  "Partially Paid": "bg-purple-50 text-purple-600 border-purple-200",
  "Completed / Paid": "bg-emerald-50 text-emerald-600 border-emerald-200",
  "Overdue": "bg-red-50 text-red-600 border-red-200",
};

const getInitialBreakdown = (timeline: string, terms: string, totalCosting: number = 0) => {
  const years = parseInt(timeline.split(' ')[0]) || 1;
  const count = (timeline === "Custom") ? 1 : years;
  return Array.from({ length: count }, (_, i) => ({
    label: `Year ${i + 1}`,
    amount: i === 0 ? totalCosting : 0,
  }));
};

type RenewalInstallment = {
  id: string;
  label: string;
  dueDate: Date;
  totalAmount: number;
  remainingAmount: number;
  status: "Paid" | "Overdue" | "Upcoming" | "Advance Applied";
  completedEntry: any;
};

function generateRenewalSchedule(project: any): RenewalInstallment[] {
  const breakdown: Array<{ label: string; amount: number }> = project.projectRenewal?.costBreakdown || [];
  const terms: string = project.projectRenewal?.paymentTerms || "Yearly";
  let remainingAdvance: number = Number(project.projectRenewal?.advancePayment || 0);
  const completedPayments: any[] = project.projectRenewal?.completedPayments || [];

  const startDate = project.goLive?.goLiveDate
    ? new Date(project.goLive.goLiveDate)
    : project.startDetails?.startDate
      ? new Date(project.startDetails.startDate)
      : new Date();

  const installments: RenewalInstallment[] = [];
  let idx = 0;

  for (let yi = 0; yi < breakdown.length; yi++) {
    const yearAmount = Number(breakdown[yi].amount) || 0;
    const yearLabel = breakdown[yi].label || `Year ${yi + 1}`;
    type Period = { label: string; date: Date; amount: number };
    const periods: Period[] = [];

    if (terms === "One-Time" || terms === "Yearly") {
      const d = new Date(startDate); d.setFullYear(d.getFullYear() + yi);
      periods.push({ label: yearLabel, date: d, amount: yearAmount });
    } else if (terms === "Monthly") {
      for (let m = 0; m < 12; m++) {
        const d = new Date(startDate); d.setMonth(d.getMonth() + yi * 12 + m);
        periods.push({ label: `${yearLabel} · Month ${m + 1}`, date: d, amount: yearAmount / 12 });
      }
    } else if (terms === "Quarterly") {
      for (let q = 0; q < 4; q++) {
        const d = new Date(startDate); d.setMonth(d.getMonth() + yi * 12 + q * 3);
        periods.push({ label: `${yearLabel} · Q${q + 1}`, date: d, amount: yearAmount / 4 });
      }
    }

    for (const period of periods) {
      let remaining = period.amount;
      if (remainingAdvance > 0) {
        const deduct = Math.min(remainingAdvance, remaining);
        remainingAdvance -= deduct; remaining -= deduct;
      }
      const completedEntry = completedPayments.find((cp: any) => cp.label === period.label);
      const now = new Date();
      let status: RenewalInstallment["status"];
      if (completedEntry) status = "Paid";
      else if (remaining === 0) status = "Advance Applied";
      else if (period.date < now) status = "Overdue";
      else status = "Upcoming";
      installments.push({ id: `inst_${idx}`, label: period.label, dueDate: period.date, totalAmount: period.amount, remainingAmount: remaining, status, completedEntry });
      idx++;
    }
  }
  return installments;
}

export default function DeliveredProjectsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [phaseFilter, setPhaseFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [pipelineFilter, setPipelineFilter] = useState("All");
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({});
  const [holdOpen, setHoldOpen] = useState(false);
  const [holdProject, setHoldProject] = useState<any>(null);

  // Modals
  const [editOpen, setEditOpen] = useState(false);
  const [editProject, setEditProject] = useState<any>(null);
  const [editForm, setEditForm] = useState<any>({});

  const handleTimelineOrTermsChange = (field: 'renewalTimeline' | 'paymentTerms', value: string) => {
    const newForm = { ...editForm, [field]: value };
    const timeline = newForm.renewalTimeline;
    const terms = newForm.paymentTerms;

    const years = parseInt(timeline.split(' ')[0]) || 1;
    const count = (timeline === "Custom") ? 1 : years;

    const newBreakdown = Array.from({ length: count }, (_, i) => {
      const existing = editForm.costBreakdown?.[i];
      return {
        label: `Year ${i + 1}`,
        amount: existing ? existing.amount : (i === 0 ? (Number(editForm.costing) || 0) : 0),
      };
    });

    setEditForm({ ...newForm, costBreakdown: newBreakdown });
  };

  // Fetch all projects (no phase restriction)
  const { data, isLoading } = useQuery({
    queryKey: ["projects", "delivery", { priority: priorityFilter, pipeline: pipelineFilter, startDate: dateRange.from, endDate: dateRange.to }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (priorityFilter !== "All") params.append("priority", priorityFilter);
      if (pipelineFilter !== "All") params.append("pipelineStatus", pipelineFilter);
      if (dateRange.from) params.append("startDate", dateRange.from);
      if (dateRange.to) params.append("endDate", dateRange.to);
      const res = await fetch(`/api/project?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  // Fetch all invoices to check which projects have invoices
  const { data: invoiceData } = useQuery({
    queryKey: ["invoices-lookup"],
    queryFn: async () => {
      const res = await fetch(`/api/invoice`);
      if (!res.ok) return { rows: [] };
      return res.json();
    },
  });

  const projectHasInvoice = (projectId: string) => {
    return invoiceData?.rows?.some((r: any) => r._id === projectId && r.invoice !== null) || false;
  };

  const updatePipelineStatusMutation = useMutation({
    mutationFn: async ({ projectId, newStatus }: { projectId: string; newStatus: string }) => {
      const res = await fetch(`/api/project/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pipelineStatus: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update pipeline status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", "delivered"] });
      toast.success("Pipeline status updated");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/project/${editProject._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update project");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", "delivered"] });
      setEditOpen(false);
      toast.success("Project updated successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const markPaymentMutation = useMutation({
    mutationFn: async ({ projectId, label, amount, dueDate }: { projectId: string; label: string; amount: number; dueDate: Date }) => {
      const res = await fetch(`/api/project/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          $push: {
            "projectRenewal.completedPayments": { label, amount, dateCollected: dueDate }
          }
        }),
      });
      if (!res.ok) throw new Error("Failed to mark payment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", "delivered"] });
      toast.success("Payment marked as collected!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleEditSubmit = () => {
    if (editForm.pipelineStatus === "On Hold" && editProject.pipelineStatus !== "On Hold") {
      setHoldProject(editProject);
      setHoldOpen(true);
      setEditOpen(false);
      return;
    }
    const totalCosting = editForm.costBreakdown?.reduce((acc: number, curr: any) => acc + (Number(curr.amount) || 0), 0) || 0;

    updateMutation.mutate({
      projectName: editForm.projectName,
      priority: editForm.priority,
      pipelineStatus: editForm.pipelineStatus,
      "startDetails.phase": editForm.phase,
      "startDetails.costing": totalCosting,
      "startDetails.assignedPerson": editForm.assignedPerson,
      "startDetails.startDate": editForm.startDate ? new Date(editForm.startDate) : undefined,
      "startDetails.endDate": editForm.endDate ? new Date(editForm.endDate) : undefined,
      "startDetails.advancePayment": Number(editForm.advancePayment) || 0,
      "startDetails.paymentTerms": editForm.paymentTerms,
      projectRenewal: {
        renewalTimeline: editForm.renewalTimeline,
        paymentTerms: editForm.paymentTerms,
        advancePayment: Number(editForm.advancePayment) || 0,
        costBreakdown: editForm.costBreakdown,
      },
      externalServices: {
        "0.billingStatus": editForm.billingStatus || "Working On",
        "0.paymentStatus": editForm.paymentStatus || "Awaiting Billing"
      },
    });
  };

  // Filter projects: must be in "Go-Live Phase" or "Delivery Phase"
  let deliveredProjects = (data?.allProjects || []).filter((p: any) => {
    console.log("Phase: ", p.startDetails?.phase);
    const phase = p.startDetails?.phase || "";
    return phase === "Go-Live Phase" || phase === "Delivered";
  });

  // Apply phase filter (All, Go Live, Delivery)
  if (phaseFilter !== "All") {
    deliveredProjects = deliveredProjects.filter((p: any) => {
      const phase = p.startDetails?.phase || "";
      if (phaseFilter === "Go Live") return phase === "Go-Live Phase";
      if (phaseFilter === "Delivery") return phase === "Delivery Phase";
      return true;
    });
  }

  // Apply search filter
  const filteredProjects = deliveredProjects.filter((p: any) =>
    p.projectName?.toLowerCase().includes(search.toLowerCase()) ||
    p.client?.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    p._id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 tracking-tight">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-md"><PackageCheck className="w-5 h-5" /></span>
            Delivered Projects
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Projects in Go‑Live or Delivery phase.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search projects..."
            className="pl-9 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <HoldProjectModal
        open={holdOpen}
        onOpenChange={setHoldOpen}
        project={holdProject}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["projects", "delivered"] });
        }}
      />

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-4 pb-4 border-b mb-2">
        {/* Phase Filter - All / Go Live / Delivery */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Phase:</span>
          <Select value={phaseFilter} onValueChange={setPhaseFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="All phases" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Go Live">Go Live</SelectItem>
              <SelectItem value="Delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Priority:</span>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[120px]"><SelectValue placeholder="All" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Normal">Normal</SelectItem>
              <SelectItem value="High">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Pipeline Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Pipeline:</span>
          <Select value={pipelineFilter} onValueChange={setPipelineFilter}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="All" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="On Hold">On Hold</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Date Range Filter */}
        <DateRangeFilter
          value={dateRange}
          onChange={(range: any) => setDateRange(range)}
        />
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-bold text-xs py-3">ID</TableHead>
              <TableHead className="font-bold text-xs py-3">Project Name</TableHead>
              <TableHead className="font-bold text-xs py-3">Company : Client</TableHead>
              <TableHead className="font-bold text-xs py-3">Phase</TableHead>
              <TableHead className="font-bold text-xs py-3">Priority</TableHead>
              <TableHead className="font-bold text-xs py-3">Pipeline</TableHead>
              <TableHead className="font-bold text-xs py-3">Assigned To</TableHead>
              <TableHead className="font-bold text-xs py-3">Billing Status</TableHead>
              <TableHead className="font-bold text-xs py-3">Payment Status</TableHead>
              <TableHead className="font-bold text-xs py-3">Date</TableHead>
              <TableHead className="font-bold text-xs py-3 text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={11} className="h-32 text-center text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></TableCell></TableRow>
            ) : filteredProjects.length === 0 ? (
              <TableRow><TableCell colSpan={11} className="h-32 text-center text-muted-foreground">No delivered projects found.</TableCell></TableRow>
            ) : filteredProjects.map((p: any, index: number) => (
              <Fragment key={p._id}>
                <TableRow className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-xs font-semibold text-emerald-600">{generateTableId("delivered", index)}</TableCell>
                  <TableCell className="font-semibold text-sm">{p.projectName}</TableCell>
                  <TableCell className="text-xs">
                    <span className="font-medium text-slate-700">{p.client?.companyName}</span>
                    <span className="text-slate-400 mx-1">:</span>
                    <span className="text-slate-500">{p.client?.clientName}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-100">
                      {p.startDetails?.phase || "Initial"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${p.priority === 'High' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                      {p.priority}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={p.pipelineStatus}
                      onValueChange={(newStatus) => {
                        if (newStatus === "On Hold") {
                          setHoldProject(p);
                          setHoldOpen(true);
                        } else {
                          updatePipelineStatusMutation.mutate({ projectId: p._id, newStatus });
                        }
                      }}
                      disabled={updatePipelineStatusMutation.isPending}
                    >
                      <SelectTrigger className="w-[130px] h-8">
                        <SelectValue>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${PIX_STATUS_STYLE[p.pipelineStatus] || PIX_STATUS_STYLE.Active}`}>
                            {p.pipelineStatus}
                          </span>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="On Hold">On Hold</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground italic">
                    {p.startDetails?.assignedPerson || "Unassigned"}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const billing = p.externalServices?.[0]?.billingStatus || "Working On";
                      return <Badge variant="outline" className={BILLING_STATUS_STYLE[billing] || BILLING_STATUS_STYLE["Working On"]}>{billing}</Badge>;
                    })()}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const payStatus = p.externalServices?.[0]?.paymentStatus || "Awaiting Billing";
                      const advance = Number(p.startDetails?.advancePayment || p.projectRenewal?.advancePayment || 0);
                      const total = Number(p.startDetails?.costing || 0);
                      const percentage = total > 0 ? Math.round((advance / total) * 100) : 0;

                      return (
                        <div className="flex flex-col gap-1.5">
                          <Badge variant="outline" className={`w-fit ${PAYMENT_STATUS_STYLE[payStatus] || PAYMENT_STATUS_STYLE["Awaiting Billing"]}`}>
                            {payStatus}
                          </Badge>
                          {advance > 0 && (
                            <div className="flex flex-col gap-0.5">
                              <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-100 w-fit text-[10px] h-5">
                                {percentage}% Paid
                              </Badge>
                              <span className="text-[10px] text-slate-400">₹{advance.toLocaleString()} of ₹{total.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    {format(new Date(p.createdAt), "dd MMM yyyy")}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5"
                        onClick={() => router.push(`/dashboard/projects/${p._id}`)}
                      >
                        <Info className="w-3.5 h-3.5" /> View
                      </Button>
                      {p.startDetails?.phase === "Go-Live Phase" && p.projectRenewal?.costBreakdown?.length > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1.5 border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                          onClick={() => setExpandedRow(expandedRow === p._id ? null : p._id)}
                        >
                          <CalendarCheck className="w-3.5 h-3.5" />
                          {expandedRow === p._id ? "Hide" : "Schedule"}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50"
                        onClick={() => {
                          setEditProject(p);
                          const timeline = p.projectRenewal?.renewalTimeline || "1 year";
                          const terms = p.projectRenewal?.paymentTerms || "Yearly";
                          setEditForm({
                            projectName: p.projectName || "",
                            priority: p.priority || "Normal",
                            pipelineStatus: p.pipelineStatus || "Active",
                            phase: p.startDetails?.phase || "Delivery Phase",
                            assignedPerson: p.startDetails?.assignedPerson || "",
                            startDate: p.startDetails?.startDate ? new Date(p.startDetails.startDate).toISOString().split('T')[0] : "",
                            endDate: p.startDetails?.endDate ? new Date(p.startDetails.endDate).toISOString().split('T')[0] : "",
                            renewalTimeline: timeline,
                            paymentTerms: terms,
                            advancePayment: p.projectRenewal?.advancePayment || 0,
                            costBreakdown: p.projectRenewal?.costBreakdown?.length ? p.projectRenewal.costBreakdown : getInitialBreakdown(timeline, terms, p.startDetails?.costing || 0),
                            billingStatus: p.externalServices?.[0]?.billingStatus || "Working On",
                            paymentStatus: p.externalServices?.[0]?.paymentStatus || "Awaiting Billing",
                          });
                          setEditOpen(true);
                        }}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>

                {/* ── Expanded Renewal Schedule Row ── */}
                {expandedRow === p._id && p.projectRenewal?.costBreakdown?.length > 0 && (() => {
                  const schedule = generateRenewalSchedule(p);
                  const advAmt = Number(p.projectRenewal?.advancePayment || 0);
                  const totalCosting = p.projectRenewal.costBreakdown.reduce((a: number, b: any) => a + (Number(b.amount) || 0), 0);
                  const statusStyle: Record<string, string> = {
                    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
                    Overdue: "bg-red-50 text-red-700 border-red-200",
                    Upcoming: "bg-blue-50 text-blue-700 border-blue-200",
                    "Advance Applied": "bg-purple-50 text-purple-700 border-purple-200",
                  };
                  return (
                    <TableRow key={`${p._id}-schedule`} className="bg-slate-50/60 hover:bg-slate-50/60">
                      <TableCell colSpan={11} className="p-0">
                        <div className="border-t border-b border-indigo-100 px-4 py-3">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <CalendarCheck className="w-4 h-4 text-indigo-500" />
                              <span className="text-sm font-bold text-slate-800">Renewal Payment Schedule</span>
                              <Badge variant="outline" className="text-[10px]">{p.projectRenewal?.paymentTerms}</Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs">
                              {advAmt > 0 && (
                                <span className="bg-purple-50 border border-purple-200 text-purple-700 px-2 py-0.5 rounded-full font-semibold">
                                  Advance: ₹{advAmt.toLocaleString()}
                                </span>
                              )}
                              <span className="font-semibold text-slate-600">Total: ₹{totalCosting.toLocaleString()}</span>
                            </div>
                          </div>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7">Cycle / Period</TableHead>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7">Due Date</TableHead>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7">Cycle Amt.</TableHead>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7">Amount Due</TableHead>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7">Status</TableHead>
                                <TableHead className="text-[10px] font-bold uppercase text-slate-500 h-7 text-right">Action</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {schedule.map((inst) => (
                                <TableRow key={inst.id} className={`${inst.status === "Paid" ? "bg-emerald-50/40" :
                                  inst.status === "Overdue" ? "bg-red-50/40" :
                                    inst.status === "Advance Applied" ? "bg-purple-50/30" : ""
                                  }`}>
                                  <TableCell className="text-xs font-semibold text-slate-700 py-2">{inst.label}</TableCell>
                                  <TableCell className="text-xs text-slate-600 py-2">
                                    {inst.dueDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                                  </TableCell>
                                  <TableCell className="text-xs font-medium text-slate-700 py-2">
                                    ₹{inst.totalAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                  </TableCell>
                                  <TableCell className="py-2">
                                    <span className={`text-xs font-bold ${inst.remainingAmount === 0 ? "text-purple-600" : "text-slate-800"}`}>
                                      {inst.remainingAmount === 0 ? "—" : `₹${inst.remainingAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                                    </span>
                                  </TableCell>
                                  <TableCell className="py-2">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle[inst.status]}`}>
                                      {inst.status}
                                    </span>
                                  </TableCell>
                                  <TableCell className="text-right py-2">
                                    {inst.status === "Paid" ? (
                                      <span className="text-[10px] text-emerald-600 font-semibold">
                                        Collected on {inst.dueDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                                      </span>
                                    ) : inst.status !== "Advance Applied" ? (
                                      projectHasInvoice(p._id) ? (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-6 text-[10px] gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                          disabled={markPaymentMutation.isPending}
                                          onClick={() => markPaymentMutation.mutate({ projectId: p._id, label: inst.label, amount: inst.remainingAmount, dueDate: inst.dueDate })}
                                        >
                                          <CircleDollarSign className="w-3 h-3" /> Collect
                                        </Button>
                                      ) : (
                                        <span className="text-[10px] text-amber-600 font-medium italic">Invoice required</span>
                                      )
                                    ) : (
                                      <span className="text-[10px] text-purple-500 font-medium">Advance Covered</span>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })()}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Edit Project: {editProject?.projectName}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-5 py-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Project Name *</Label>
              <Input value={editForm.projectName} onChange={e => setEditForm({ ...editForm, projectName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Pipeline Status</Label>
              <Select
                value={editForm.pipelineStatus}
                onValueChange={(v) => {
                  setEditForm({ ...editForm, pipelineStatus: v });
                  if (v === "On Hold") {
                    setHoldProject(editProject);
                    setHoldOpen(true);
                  }
                }}
              >
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Current Phase</Label>
              <Input value={editForm.phase} onChange={e => setEditForm({ ...editForm, phase: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Priority</Label>
              <Select value={editForm.priority} onValueChange={v => setEditForm({ ...editForm, priority: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Assigned To</Label>
              <Input value={editForm.assignedPerson} onChange={e => setEditForm({ ...editForm, assignedPerson: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Start Date</Label>
              <Input type="date" value={editForm.startDate} onChange={e => setEditForm({ ...editForm, startDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">End Date</Label>
              <Input type="date" value={editForm.endDate} onChange={e => setEditForm({ ...editForm, endDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Renewal Timeline</Label>
              <Select value={editForm.renewalTimeline} onValueChange={v => handleTimelineOrTermsChange('renewalTimeline', v)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1 year">1 Year</SelectItem>
                  <SelectItem value="2 year">2 Years</SelectItem>
                  <SelectItem value="3 year">3 Years</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Payment Terms</Label>
              <Select value={editForm.paymentTerms} onValueChange={v => handleTimelineOrTermsChange('paymentTerms', v)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="One-Time">One-Time</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Quarterly">Quarterly</SelectItem>
                  <SelectItem value="Yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Advance Payment Taken (₹)</Label>
              <Input
                type="number"
                min="0"
                value={editForm.advancePayment || ''}
                onChange={e => setEditForm({ ...editForm, advancePayment: Number(e.target.value) })}
                placeholder="e.g. 5000"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Billing Status</Label>
              <Select value={editForm.billingStatus || "Working On"} onValueChange={v => setEditForm({ ...editForm, billingStatus: v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Working On">Working On</SelectItem>
                  <SelectItem value="Invoice Generated">Invoice Generated</SelectItem>
                  <SelectItem value="Given to Client">Given to Client</SelectItem>
                  <SelectItem value="Receiving">Receiving</SelectItem>
                  <SelectItem value="Under Process">Under Process</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-slate-500">Payment Status</Label>
              <Select value={editForm.paymentStatus || "Pending"} onValueChange={v => setEditForm({ ...editForm, paymentStatus: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Awaiting Payment">Awaiting Payment</SelectItem>
                  <SelectItem value="Completed / Paid">Completed / Paid</SelectItem>
                  <SelectItem value="Overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(editForm.costBreakdown?.length > 0) && (
              <div className="col-span-2 mt-2 space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold uppercase text-slate-500">Cost Breakdown</Label>
                  <Badge variant="secondary" className="text-[10px]">
                    Total: ₹{editForm.costBreakdown.reduce((acc: number, curr: any) => acc + (Number(curr.amount) || 0), 0).toLocaleString()}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border">
                  {editForm.costBreakdown.map((item: any, idx: number) => {
                    const divisor = editForm.paymentTerms === "Monthly" ? 12 : editForm.paymentTerms === "Quarterly" ? 4 : 1;
                    const installment = (Number(item.amount) || 0) / divisor;
                    return (
                      <div key={idx} className="space-y-1.5 bg-white p-2 rounded border shadow-sm">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">{item.label}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={item.amount || ''}
                          onChange={(e) => {
                            const newBreakdown = [...editForm.costBreakdown];
                            newBreakdown[idx].amount = Number(e.target.value);
                            setEditForm({ ...editForm, costBreakdown: newBreakdown });
                          }}
                          className="h-8 text-sm"
                          placeholder="Amount"
                        />
                        {divisor > 1 && (
                          <p className="text-[10px] text-slate-500 italic">
                            {editForm.paymentTerms} installment: ₹{installment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={updateMutation.isPending}
              onClick={handleEditSubmit}
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <HoldProjectModal
        open={holdOpen}
        onOpenChange={setHoldOpen}
        project={holdProject}
      />
    </div>
  );
}