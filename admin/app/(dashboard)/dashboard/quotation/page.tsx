"use client";

import { generateTableId } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, SelectGroup, SelectLabel
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  FileText, Loader2, Plus,
  Trash2, Calendar as CalendarIcon, MapPin, Mail, Phone, User,
  ArrowRightCircle, Briefcase
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import QuotationPreview from "@/components/QuotationPreview";
import { Editor } from "primereact/editor";
import DOMPurify from "isomorphic-dompurify";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DateRangeFilter } from "@/components/DateRangeFilter";

const QUOTATION_STATUSES = ["Sent", "Follow-up", "Approved", "Converted", "Cancelled"] as const;
type QuotationStatus = typeof QUOTATION_STATUSES[number];

const STATUS_STYLES: Record<string, string> = {
  "Sent": "bg-blue-50 text-blue-700 border-blue-200",
  "Follow-up": "bg-amber-50 text-amber-700 border-amber-200",
  "Approved": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Converted": "bg-purple-50 text-purple-700 border-purple-200",
  "Cancelled": "bg-red-50 text-red-600 border-red-200",
};

const EMPTY_FORM = {
  leadId: "none",
  existingClientId: "",
  productReference: "",
  project: "",
  quotationDate: new Date().toISOString().split("T")[0],
  clientInfo: "",
  requirement: "",
  projectScopeDescription: "",
  commercial: 0,
  timeline: "",
  paymentTerms: "",
  otherTerms: "",
  letterhead: "No",
  letterheadRef: "",
  sentVia: "Email",
  quotationStatus: "Sent" as QuotationStatus,
  followupNotification: true,
  cancelReason: "",
};

const EMPTY_PROJECT_FORM = {
  projectName: "",
  quotation: "",
  client: "",
  product: "",
  priority: "Normal",
  pipelineStatus: "Active",
  phase: "UAT Phase",
  requirement: "",
  projectScopeDescription: "",
  reportType: "Overview",
  costing: 0,
  assignedPerson: "",
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
  renewalTimeline: "1 year",
  paymentTerms: "Yearly",
  costBreakdown: [] as Array<{ label: string; amount: number }>,
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${style}`}>
      {status}
    </span>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</Label>
      {children}
    </div>
  );
}

const getInitialBreakdown = (timeline: string, terms: string, totalCosting: number = 0) => {
  const years = parseInt(timeline.split(' ')[0]) || 1;
  const count = (timeline === "Custom") ? 1 : years;

  return Array.from({ length: count }, (_, i) => ({
    label: `Year ${i + 1}`,
    amount: i === 0 ? totalCosting : 0,
  }));
};

export default function QuotationPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelPrompt, setCancelPrompt] = useState<{ id: string; onContinue: (reason: string) => void } | null>(null);
  const [cancelReasonText, setCancelReasonText] = useState("");
  const [viewQuotation, setViewQuotation] = useState<any>(null);
  const [editQuotation, setEditQuotation] = useState<any>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpRemarks, setFollowUpRemarks] = useState("");
  const [followUpOutcome, setFollowUpOutcome] = useState("Pending");
  const [followUpDate, setFollowUpDate] = useState<Date | undefined>(new Date());
  const [nextFollowUpDate, setNextFollowUpDate] = useState<Date | undefined>(undefined);
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({});
  const [convertOpen, setConvertOpen] = useState(false);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [statusFilter, setStatusFilter] = useState("All");

  const handleProjectTimelineOrTermsChange = (field: 'renewalTimeline' | 'paymentTerms', value: string) => {
    const newForm = { ...projectForm, [field]: value };
    const timeline = newForm.renewalTimeline;
    const terms = newForm.paymentTerms;

    const years = parseInt(timeline.split(' ')[0]) || 1;
    const count = (timeline === "Custom") ? 1 : years;

    const newBreakdown = Array.from({ length: count }, (_, i) => {
      const existing = projectForm.costBreakdown?.[i];
      return {
        label: `Year ${i + 1}`,
        amount: existing ? existing.amount : (i === 0 ? (Number(projectForm.costing) || 0) : 0),
      };
    });

    setProjectForm({ ...newForm, costBreakdown: newBreakdown });
  };

  const set = (patch: Partial<typeof EMPTY_FORM>) => setForm((f) => ({ ...f, ...patch }));
  const setP = (patch: Partial<typeof EMPTY_PROJECT_FORM>) => setProjectForm((f) => ({ ...f, ...patch }));
  const resetForm = () => { setForm(EMPTY_FORM); };

  const { data, isLoading } = useQuery({
    queryKey: ["quotations", { status: statusFilter, startDate: dateRange.from, endDate: dateRange.to }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "All") params.append("status", statusFilter);
      if (dateRange.from) params.append("startDate", dateRange.from);
      if (dateRange.to) params.append("endDate", dateRange.to);
      const res = await fetch(`/api/quotation?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch quotations");
      return res.json();
    },
  });

  const { data: clientsData } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const res = await fetch("/api/client");
      if (!res.ok) throw new Error("Failed to fetch clients");
      return res.json();
    },
  });

  const { data: leadsData } = useQuery({
    queryKey: ["all-leads"],
    queryFn: async () => {
      const res = await fetch("/api/leads?limit=1000"); // Grab a large subset of leads to show in dropdown
      if (!res.ok) throw new Error("Failed to fetch leads");
      return res.json();
    },
  });

  const { data: navData, isLoading: navLoading } = useQuery<any[]>({
    queryKey: ["navbar-data"],
    queryFn: async () => {
      const res = await fetch("/api/navbar");
      if (!res.ok) throw new Error("Failed to fetch navbar");
      const json = await res.json();
      return Array.isArray(json) ? json : (json.items || []);
    },
  });

  const { data: letterheadsData } = useQuery({
    queryKey: ["letterhead-config"],
    queryFn: async () => {
      const res = await fetch("/api/letterhead-config");
      if (!res.ok) throw new Error("Failed to fetch letterheads");
      return res.json();
    },
  });

  const getProductPath = (selectedId: string) => {
    if (!navData || !Array.isArray(navData)) return selectedId;
    for (const parent of navData) {
      for (const child of (parent.children || [])) {
        if ((child._id || child.url) === selectedId) return `${parent.title} > ${child.title}`;
        for (const grandchild of (child.children || [])) {
          if ((grandchild._id || grandchild.url) === selectedId) {
            return `${parent.title} > ${child.title} > ${grandchild.title}`;
          }
        }
      }
    }
    return selectedId;
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        lead: form.leadId !== "none" ? form.leadId : undefined,
        client: form.existingClientId,
        productReference: getProductPath(form.productReference),
        project: form.project,
        quotationDate: form.quotationDate,
        clientInfo: form.clientInfo,
        requirement: form.requirement,
        projectScopeDescription: form.projectScopeDescription,
        commercial: Number(form.commercial),
        timeline: form.timeline,
        paymentTerms: form.paymentTerms,
        otherTerms: form.otherTerms,
        letterhead: form.letterhead,
        letterheadRef: (form.letterhead === "Yes" && form.letterheadRef) ? form.letterheadRef : null,
        sentVia: form.sentVia,
        quotationStatus: form.quotationStatus,
        followupNotification: form.followupNotification,
      };

      const res = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create quotation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setOpen(false);
      resetForm();
      toast.success("Quotation created successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateQuotationMutation = useMutation({
    mutationFn: async (overrideForm?: typeof EMPTY_FORM) => {
      const formToSubmit = overrideForm || editForm;
      const res = await fetch(`/api/quotation/${editQuotation._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead: formToSubmit.leadId !== "none" ? formToSubmit.leadId : undefined,
          client: formToSubmit.existingClientId,
          productReference: getProductPath(formToSubmit.productReference),
          project: formToSubmit.project,
          quotationDate: formToSubmit.quotationDate,
          clientInfo: formToSubmit.clientInfo,
          requirement: formToSubmit.requirement,
          projectScopeDescription: formToSubmit.projectScopeDescription,
          commercial: Number(formToSubmit.commercial),
          timeline: formToSubmit.timeline,
          paymentTerms: formToSubmit.paymentTerms,
          otherTerms: formToSubmit.otherTerms,
          letterhead: formToSubmit.letterhead,
          letterheadRef: (formToSubmit.letterhead === "Yes" && formToSubmit.letterheadRef) ? formToSubmit.letterheadRef : null,
          sentVia: formToSubmit.sentVia,
          quotationStatus: formToSubmit.quotationStatus,
          followupNotification: formToSubmit.followupNotification,
          cancelReason: formToSubmit.cancelReason,
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setEditQuotation(null);
      setCancelPrompt(null);
      setCancelReasonText("");
      toast.success("Quotation updated successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, cancelReason }: { id: string; status: string; cancelReason?: string }) => {
      const payload: any = { quotationStatus: status };
      if (cancelReason !== undefined) payload.cancelReason = cancelReason;

      const res = await fetch(`/api/quotation/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setCancelPrompt(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/quotation/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      toast.success("Quotation deleted");
    },
  });

  const followUpMutation = useMutation({
    mutationFn: async ({ id, remarks, outcome, followup_Date, nextFollowUpDate }: { id: string; remarks: string; outcome: string; followup_Date?: string; nextFollowUpDate?: string }) => {
      const res = await fetch(`/api/quotation/${id}/followup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remarks, outcome, followup_Date, nextFollowUpDate }),
      });
      if (!res.ok) throw new Error("Failed to add follow-up");
      return res.json();
    },
    onSuccess: (updatedQuotation) => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setViewQuotation(updatedQuotation);
      setFollowUpOpen(false);
      setFollowUpRemarks("");
      setFollowUpOutcome("Pending");
      setFollowUpDate(new Date());
      setNextFollowUpDate(undefined);
      toast.success("Follow-up recorded successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const convertToProjectMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        projectName: projectForm.projectName,
        quotation: projectForm.quotation || undefined,
        client: projectForm.client,
        product: projectForm.product,
        priority: projectForm.priority,
        pipelineStatus: projectForm.pipelineStatus,
        startDetails: {
          phase: projectForm.phase,
          requirement: projectForm.requirement,
          projectScopeDescription: projectForm.projectScopeDescription,
          reportType: projectForm.reportType,
          costing: Number(projectForm.costing),
          assignedPerson: projectForm.assignedPerson,
          startDate: projectForm.startDate ? new Date(projectForm.startDate) : undefined,
          endDate: projectForm.endDate ? new Date(projectForm.endDate) : undefined,
        },
        projectRenewal: {
          renewalTimeline: projectForm.renewalTimeline,
          paymentTerms: projectForm.paymentTerms,
          costBreakdown: projectForm.costBreakdown,
        }
      };

      const res = await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create project");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setConvertOpen(false);
      setViewQuotation(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      toast.success("Project created! Quotation converted.");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const isFormValid = !!form.existingClientId && !!form.commercial;

  const renderFormFields = (f: typeof EMPTY_FORM, setF: (patch: any) => void) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
      <div className="space-y-4">
        <FieldGroup label="Select Client *">
          <Select value={f.existingClientId} onValueChange={(v) => setF({ existingClientId: v })}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Search & select a client..." />
            </SelectTrigger>
            <SelectContent>
              {clientsData?.clients?.map((c: any) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.companyName || c.clientName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldGroup>

        <FieldGroup label="Product Reference">
          <Select value={f.productReference} onValueChange={(v) => setF({ productReference: v })}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select product">
                {f.productReference && getProductPath(f.productReference)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {navData?.map((parent, idx) => (
                <SelectGroup key={idx}>
                  <SelectLabel>{parent.title}</SelectLabel>
                  {parent.children?.map((child: any, i: number) => (
                    <div key={i} className="ml-2 border-l pl-2">
                      <SelectItem value={child._id || child.url || child.title}>{child.title}</SelectItem>
                      {child.children?.map((gc: any, it: number) => (
                        <SelectItem key={it} value={gc._id || gc.url || gc.title} className="pl-6 text-xs text-muted-foreground">{gc.title}</SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </FieldGroup>

        <FieldGroup label="Lead Reference (Optional)">
          <Select
            value={f.leadId}
            onValueChange={(v) => {
              const selectedLead = leadsData?.leads?.find((l: any) => l._id === v);
              if (selectedLead && v !== "none") {
                setF({
                  leadId: v,
                  existingClientId: selectedLead.clientReference?._id || "",
                  productReference: selectedLead.productReference || "",
                  clientInfo: selectedLead.notes || "",
                });
              } else {
                setF({ leadId: v });
              }
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a lead..." />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              <SelectItem value="none">None</SelectItem>
              {leadsData?.leads?.map((l: any) => (
                <SelectItem key={l._id} value={l._id}>
                  {l.clientReference?.companyName || "Unnamed"} - {l.productReference || "No Product"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldGroup>

        <div className="grid grid-cols-2 gap-3">
          <FieldGroup label="Quotation Date">
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <Input type="date" className="pl-8" value={f.quotationDate} onChange={(e) => setF({ quotationDate: e.target.value })} />
            </div>
          </FieldGroup>
          <FieldGroup label="Commercial value *">
            <Input type="number" min="0" value={f.commercial} onChange={(e) => setF({ commercial: e.target.value })} />
          </FieldGroup>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FieldGroup label="Sent Via">
            <Select value={f.sentVia} onValueChange={(v) => setF({ sentVia: v })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Email">Email</SelectItem>
                <SelectItem value="WhatsApp">WhatsApp</SelectItem>
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup label="Letterhead?">
            <Select value={f.letterhead} onValueChange={(v) => setF({ letterhead: v, letterheadRef: v === "No" ? "" : f.letterheadRef })}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Yes">Yes</SelectItem>
                <SelectItem value="No">No</SelectItem>
              </SelectContent>
            </Select>
          </FieldGroup>
          {f.letterhead === "Yes" && (
            <FieldGroup label="Select Letterhead">
              <Select value={f.letterheadRef || ""} onValueChange={(v) => setF({ letterheadRef: v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {letterheadsData?.config?.map((lh: any) => (
                    <SelectItem key={lh._id} value={lh._id}>
                      {lh.name} {lh.isDefault && "(Default)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldGroup>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <FieldGroup label="Status">
          <Select value={f.quotationStatus} onValueChange={(v) => setF({ quotationStatus: v })}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {QUOTATION_STATUSES.map(s => <SelectItem key={s} value={s}><StatusBadge status={s} /></SelectItem>)}
            </SelectContent>
          </Select>
        </FieldGroup>
        <FieldGroup label="Requirement / Use Case">
          <Editor
            value={f.requirement}
            onTextChange={(e) => setF({ requirement: e.htmlValue || "" })}
            style={{ height: "120px" }}
          />
        </FieldGroup>
        <FieldGroup label="Project Scope">        <Editor value={f.projectScopeDescription} onTextChange={(e) => setF({ projectScopeDescription: e.htmlValue || "" })} style={{ height: "120px" }} />      </FieldGroup>
        <div className="grid grid-cols-2 gap-3">
          <FieldGroup label="Timeline">
            <Input value={f.timeline} onChange={(e) => setF({ timeline: e.target.value })} placeholder="e.g. 2 weeks" />
          </FieldGroup>
          <FieldGroup label="Payment Terms">
            <Select value={f.paymentTerms} onValueChange={(v) => setF({ paymentTerms: v })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select terms..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="50% Advance">50% Advance</SelectItem>
                <SelectItem value="70% Advance">70% Advance</SelectItem>
                <SelectItem value="100% Advance">100% Advance</SelectItem>
                <SelectItem value="Net 30">Net 30</SelectItem>
                <SelectItem value="Net 60">Net 60</SelectItem>
                <SelectItem value="Custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </FieldGroup>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quotations Management</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Create, track, and manage all your client quotations.
          </p>
        </div>

        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm">
              <Plus className="h-4 w-4" /> Create Quotation
            </Button>
          </DialogTrigger>

          <DialogContent className="!max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 border-none shadow-2xl bg-white">
            <DialogHeader className="px-8 py-5 border-b bg-slate-50/60 sticky top-0 z-10">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Create Quotation
              </DialogTitle>
            </DialogHeader>

            <div className="px-8 py-6">
              {renderFormFields(form, set)}
            </div>

            <DialogFooter className="px-8 py-5 bg-slate-50 border-t flex items-center gap-3">
              <Button variant="outline" onClick={() => { setOpen(false); resetForm(); }}>Cancel</Button>
              <Button onClick={() => createMutation.mutate()} className="bg-blue-600 hover:bg-blue-700 px-8" disabled={createMutation.isPending || !isFormValid}>
                {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Quotation"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {/* Status Filter Dropdown */}
      <div className="flex items-center gap-4 pb-2 border-b">
        <DateRangeFilter
          value={dateRange}
          onChange={(range) => {
            setDateRange(range);
          }}
        />
        <span className="text-sm font-medium text-muted-foreground">Filter by status:</span>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">
              All {data?.totalItems ? `(${data.totalItems})` : ''}
            </SelectItem>
            {QUOTATION_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status} {data?.statusCounts?.[status] ? `(${data.statusCounts[status]})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold text-xs py-3 w-[8%]">ID</TableHead>
              <TableHead className="font-bold text-xs py-3 w-[18%]">Client</TableHead>
              <TableHead className="font-bold text-xs py-3 w-[20%]">Product/Project</TableHead>
              <TableHead className="font-bold text-xs py-3 w-[15%]">Commercials</TableHead>
              <TableHead className="font-bold text-xs py-3 w-[15%]">Status</TableHead>
              <TableHead className="font-bold text-xs py-3 w-[15%]">Quotation Date</TableHead>
              <TableHead className="font-bold text-xs py-3 text-right pr-6 w-[15%]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  <Loader2 className="animate-spin inline mr-2 h-4 w-4" />
                  Loading...
                </TableCell>
              </TableRow>
            ) : data?.quotations?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No quotations found for the selected filters.
                </TableCell>
              </TableRow>
            ) : data?.quotations?.map((q: any, index: number) => (
              <TableRow key={q._id} className="group hover:bg-muted/30 transition-colors">
                <TableCell className="font-mono text-xs font-semibold text-blue-600">{generateTableId("quotation", index)}</TableCell>
                <TableCell className="font-semibold text-sm">
                  {q.client?.companyName || q.client?.clientName || "N/A"}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-xs space-y-1">
                    {q.productReference && <span className="text-muted-foreground">{q.productReference}</span>}
                    {q.project && <Badge variant="secondary" className="w-fit leading-none">{q.project}</Badge>}
                  </div>
                </TableCell>
                <TableCell className="font-medium text-sm">
                  ₹ {q.commercial?.toLocaleString() ?? 0}
                </TableCell>
                <TableCell>
                  <Select
                    defaultValue={q.quotationStatus}
                    onValueChange={(v) => {
                      if (v === "Cancelled") {
                        setCancelReasonText(q.cancelReason || "");
                        setCancelPrompt({
                          id: q._id,
                          onContinue: (reason) => {
                            updateStatusMutation.mutate({ id: q._id, status: v, cancelReason: reason });
                          }
                        });
                      } else {
                        updateStatusMutation.mutate({ id: q._id, status: v });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full h-8 w-[130px] border-none shadow-none"><StatusBadge status={q.quotationStatus} /></SelectTrigger>
                    <SelectContent>
                      {QUOTATION_STATUSES.map(s => <SelectItem key={s} value={s}><StatusBadge status={s} /></SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  {format(new Date(q.quotationDate), "dd MMM yyyy")}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setViewQuotation(q)}>View</Button>
                    <Button
                      variant="outline"
                      className="text-blue-500 bg-blue-400"
                      size="sm"
                      onClick={() => {
                        setEditQuotation(q);
                        setEditForm({
                          leadId: q.lead?._id || "none",
                          existingClientId: q.client?._id || "",
                          productReference: q.productReference || "",
                          project: q.project || "",
                          quotationDate: q.quotationDate?.split("T")[0] || "",
                          clientInfo: q.clientInfo || "",
                          requirement: q.requirement || "",
                          projectScopeDescription: q.projectScopeDescription || "",
                          commercial: q.commercial || 0,
                          timeline: q.timeline || "",
                          paymentTerms: q.paymentTerms || "",
                          otherTerms: q.otherTerms || "",
                          letterhead: q.letterhead || "No",
                          letterheadRef: q.letterheadRef?._id || q.letterheadRef || "",
                          sentVia: q.sentVia || "Email",
                          quotationStatus: q.quotationStatus || "Sent",
                          followupNotification: q.followupNotification ?? true,
                          cancelReason: q.cancelReason || "",
                        });
                      }}
                    >Edit</Button>
                    <Button variant="destructive" size="sm" onClick={() => setDeleteId(q._id)}>Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle className="text-red-600">Confirm Delete</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}>
                {deleteMutation.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewQuotation} onOpenChange={() => setViewQuotation(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="text-center font-semibold text-xl">Quotation Details</DialogTitle></DialogHeader>
            {viewQuotation && (
              <div className="space-y-4 text-sm">
                <QuotationPreview
                  template={viewQuotation.letterheadRef || undefined}
                  quotationData={{
                    _id: viewQuotation._id,
                    quotationDate: viewQuotation.quotationDate,
                    clientCompanyName: viewQuotation.client?.companyName || viewQuotation.client?.clientName || "Unknown",
                    productReference: viewQuotation.productReference,
                    project: viewQuotation.project,
                    requirement: viewQuotation.requirement || viewQuotation.clientInfo,
                    projectScopeDescription: viewQuotation.projectScopeDescription,
                    commercial: viewQuotation.commercial,
                    timeline: viewQuotation.timeline,
                    paymentTerms: viewQuotation.paymentTerms,
                    otherTerms: viewQuotation.otherTerms,
                  }}
                  showPrintButton={true}
                />
                {viewQuotation.quotationStatus === "Cancelled" && viewQuotation.cancelReason && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-md">
                    <p className="font-semibold text-destructive mb-1">Cancellation Reason:</p>
                    <p className="text-red-800">{viewQuotation.cancelReason}</p>
                  </div>
                )}

                {/* Follow-up History */}
                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Follow-up History <span className="text-xs font-normal text-muted-foreground ml-1">({viewQuotation.followUps?.length || 0}/4)</span></h4>
                    <Button
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 gap-1.5 text-xs text-white"
                      disabled={viewQuotation.followUps?.length >= 4}
                      onClick={() => {
                        setFollowUpRemarks("");
                        setFollowUpOutcome("Pending");
                        setFollowUpDate(new Date());
                        setNextFollowUpDate(undefined);
                        setFollowUpOpen(true);
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Follow-up
                    </Button>
                  </div>

                  {viewQuotation.followUps?.length >= 4 && (
                    <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-700">
                      <strong>Limit Reached:</strong> Maximum 4 follow-ups allowed. The quotation will be auto-cancelled 2 days after the 4th follow-up if not converted.
                    </div>
                  )}

                  {viewQuotation.followUps && viewQuotation.followUps.length > 0 ? (
                    <div className="space-y-3">
                      {[...viewQuotation.followUps].reverse().map((fu: any, idx: number) => {
                        const outcomeStyle = fu.outcome === "Converted"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : fu.outcome === "Cancelled"
                            ? "bg-rose-50 text-rose-600 border-rose-200"
                            : "bg-amber-50 text-amber-700 border-amber-200";
                        return (
                          <div key={idx} className="p-3 bg-slate-50 border rounded-lg space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                {new Date(fu.followup_Date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                              </span>
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold border ${outcomeStyle}`}>
                                {fu.outcome}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700">{fu.remarks}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No follow-ups recorded yet.</p>
                  )}
                </div>

                {viewQuotation.quotationStatus !== "Cancelled" && viewQuotation.quotationStatus !== "Converted" && (
                  <div className="pt-4 border-t mt-4">
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2 text-white"
                      onClick={() => {
                        setProjectForm({
                          ...EMPTY_PROJECT_FORM,
                          quotation: viewQuotation._id,
                          client: viewQuotation.client?._id || "",
                          product: viewQuotation.productReference || "",
                          requirement: viewQuotation.requirement || viewQuotation.clientInfo || "",
                          projectScopeDescription: viewQuotation.projectScopeDescription || "",
                          costing: viewQuotation.commercial || 0,
                          costBreakdown: getInitialBreakdown("1 year", "Yearly", viewQuotation.commercial || 0),
                        });
                        setConvertOpen(true);
                      }}
                    >
                      <ArrowRightCircle className="h-4 w-4" />
                      Convert to Project
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Follow-up Dialog */}
        <Dialog open={followUpOpen} onOpenChange={setFollowUpOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Record Follow-up</DialogTitle>
            </DialogHeader>
            {viewQuotation && (
              <div className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-md">
                  <p className="text-sm font-semibold text-blue-800">
                    Quotation <span className="font-mono">{viewQuotation._id?.slice(-6).toUpperCase()}</span>
                  </p>
                  <p className="text-xs text-blue-600">Client: {viewQuotation.client?.companyName || "Unknown"}</p>
                </div>

                <FieldGroup label="Follow-up Date *">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !followUpDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {followUpDate ? format(followUpDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={followUpDate}
                        onSelect={setFollowUpDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </FieldGroup>

                <FieldGroup label="Remarks / Discussion Notes *">
                  <Textarea
                    placeholder="Summarize the conversation or next steps..."
                    value={followUpRemarks}
                    onChange={(e) => setFollowUpRemarks(e.target.value)}
                    className="resize-y h-24"
                  />
                </FieldGroup>

                <FieldGroup label="Next Follow-up Date (Optional)">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !nextFollowUpDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {nextFollowUpDate ? format(nextFollowUpDate, "PPP") : <span>Set next follow-up date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={nextFollowUpDate}
                        onSelect={setNextFollowUpDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <p className="text-xs text-muted-foreground mt-1.5">A notification will be scheduled for this date.</p>
                </FieldGroup>

                <FieldGroup label="Follow-up Outcome">
                  <Select value={followUpOutcome} onValueChange={setFollowUpOutcome}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending (Still Negotiating)</SelectItem>
                      <SelectItem value="Converted">Converted (Deal Won)</SelectItem>
                      <SelectItem value="Cancelled">Cancelled (Deal Lost)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">* Selecting Converted or Cancelled will also update the quotation status.</p>
                </FieldGroup>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setFollowUpOpen(false)}>Cancel</Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!followUpRemarks.trim() || followUpMutation.isPending}
                onClick={() => {
                  if (viewQuotation) {
                    followUpMutation.mutate({
                      id: viewQuotation._id,
                      remarks: followUpRemarks,
                      outcome: followUpOutcome,
                      followup_Date: followUpDate ? followUpDate.toISOString() : undefined,
                      nextFollowUpDate: nextFollowUpDate ? nextFollowUpDate.toISOString() : undefined,
                    });
                  }
                }}
              >
                {followUpMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Follow-up"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Convert to Project Dialog */}
        <Dialog open={convertOpen} onOpenChange={(v) => { setConvertOpen(v); if (!v) setProjectForm(EMPTY_PROJECT_FORM); }}>
          <DialogContent className="max-w-4xl! max-h-[90vh] overflow-y-auto w-[95vw] p-0 border-none shadow-2xl bg-white">
            <DialogHeader className="px-8 py-5 border-b bg-linear-to-r from-emerald-50 to-teal-50 sticky top-0 z-10">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <ArrowRightCircle className="w-5 h-5 text-emerald-600" /> Convert Quotation to Project
              </DialogTitle>
              <p className="text-xs text-emerald-700 mt-1">This will create a new Project and mark this Quotation as <strong>Converted</strong>.</p>
            </DialogHeader>

            <div className="px-8 py-6 grid grid-cols-1 gap-x-10 gap-y-6">
              <div className="space-y-4">
                <FieldGroup label="Project Name *">
                  <Input value={projectForm.projectName} onChange={(e) => setP({ projectName: e.target.value })} placeholder="Enterprise Project..." />
                </FieldGroup>

                <FieldGroup label="Client *">
                  <Select value={projectForm.client} onValueChange={(v) => setP({ client: v })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select Client" /></SelectTrigger>
                    <SelectContent>
                      {clientsData?.clients?.map((c: any) => <SelectItem key={c._id} value={c._id}>{c.companyName || c.clientName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                <FieldGroup label="Product Reference *">
                  <Select value={projectForm.product} onValueChange={(v) => setP({ product: v })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select product">
                      {projectForm.product && getProductPath(projectForm.product)}
                    </SelectValue></SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {navData?.map((parent: any, idx: number) => (
                        <SelectGroup key={idx}>
                          <SelectLabel className="bg-slate-100">{parent.title}</SelectLabel>
                          {parent.children?.map((child: any, i: number) => (
                            <div key={i} className="ml-2 border-l pl-2">
                              <SelectItem value={child._id || child.url || child.title}>{child.title}</SelectItem>
                              {child.children?.map((gc: any, it: number) => (
                                <SelectItem key={it} value={gc._id || gc.url || gc.title} className="pl-6 text-xs">{gc.title}</SelectItem>
                              ))}
                            </div>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                <div className="grid grid-cols-1 gap-4">
                  <FieldGroup label="Priority">
                    <Select value={projectForm.priority} onValueChange={(v) => setP({ priority: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup label="Initial Phase">
                    <Input value={projectForm.phase} onChange={(e) => setP({ phase: e.target.value })} />
                  </FieldGroup>
                </div>
              </div>

              <div className="space-y-4">
                <FieldGroup label="Requirement">
                  <Editor
                    value={projectForm.requirement}
                    onTextChange={(e) => setP({ requirement: e.htmlValue || "" })}
                    style={{ height: "120px" }}
                  />
                </FieldGroup>

                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup label="Renewal Timeline">
                    <Select value={projectForm.renewalTimeline} onValueChange={(v) => handleProjectTimelineOrTermsChange('renewalTimeline', v)}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1 year">1 Year</SelectItem>
                        <SelectItem value="2 year">2 Years</SelectItem>
                        <SelectItem value="3 year">3 Years</SelectItem>
                        <SelectItem value="Custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup label="Renewal Terms">
                    <Select value={projectForm.paymentTerms} onValueChange={(v) => handleProjectTimelineOrTermsChange('paymentTerms', v)}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="One-Time">One-Time</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                </div>

                {projectForm.costBreakdown?.length > 0 && (
                  <div className="col-span-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-bold uppercase text-slate-500">Cost Breakdown</Label>
                      <Badge variant="secondary" className="text-[10px]">
                        Total: ₹{projectForm.costBreakdown.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border max-h-[250px] overflow-y-auto">
                      {projectForm.costBreakdown.map((item, index) => {
                        const divisor = projectForm.paymentTerms === "Monthly" ? 12 : projectForm.paymentTerms === "Quarterly" ? 4 : 1;
                        const installment = (Number(item.amount) || 0) / divisor;

                        return (
                          <div key={index} className="space-y-1.5 bg-white p-2 rounded border shadow-sm">
                            <Label className="text-[10px] font-bold uppercase text-slate-400">{item.label}</Label>
                            <Input
                              type="number"
                              min="0"
                              value={item.amount || ''}
                              onChange={(e) => {
                                const newBreakdown = [...projectForm.costBreakdown];
                                newBreakdown[index].amount = Number(e.target.value);
                                const total = newBreakdown.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
                                setProjectForm({ ...projectForm, costBreakdown: newBreakdown, costing: total });
                              }}
                              className="h-8 text-sm"
                              placeholder="Amount"
                            />
                            {divisor > 1 && (
                              <p className="text-[10px] text-slate-500 italic">
                                {projectForm.paymentTerms} installment: ₹{installment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="px-8 py-5 bg-slate-50 border-t flex items-center gap-3">
              <Button variant="outline" onClick={() => { setConvertOpen(false); setProjectForm(EMPTY_PROJECT_FORM); }}>Cancel</Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 px-8 gap-2 border-none shadow-sm"
                disabled={!projectForm.projectName || !projectForm.client || convertToProjectMutation.isPending}
                onClick={() => convertToProjectMutation.mutate()}
              >
                {convertToProjectMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><ArrowRightCircle className="w-4 h-4" /> Save & Convert</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!editQuotation} onOpenChange={() => setEditQuotation(null)}>
          <DialogContent className="max-w-5xl! w-[95vw] max-h-[90vh] overflow-y-auto p-0">
            <DialogHeader className="px-8 py-5 border-b bg-slate-50"><DialogTitle className="text-lg font-bold">Edit Quotation</DialogTitle></DialogHeader>
            <div className="px-8 py-6">{renderFormFields(editForm, (patch) => setEditForm({ ...editForm, ...patch }))}</div>
            <DialogFooter className="px-8 py-5 border-t">
              <Button variant="outline" onClick={() => setEditQuotation(null)}>Cancel</Button>
              <Button
                onClick={() => {
                  if (editForm.quotationStatus === "Cancelled") {
                    setCancelReasonText(editForm.cancelReason || "");
                    setCancelPrompt({
                      id: editQuotation._id,
                      onContinue: (reason) => {
                        const updatedForm = { ...editForm, cancelReason: reason };
                        setEditForm(updatedForm);
                        updateQuotationMutation.mutate(updatedForm);
                      }
                    });
                  } else {
                    updateQuotationMutation.mutate(editForm);
                  }
                }}
                disabled={updateQuotationMutation.isPending}
              >
                {updateQuotationMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!cancelPrompt} onOpenChange={(open) => { if (!open) setCancelPrompt(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle className="text-red-600">Updating Status...</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2 mt-4">
                <Label>Reason for this status</Label>
                <Textarea placeholder="Please provide a reason..." value={cancelReasonText} onChange={(e) => setCancelReasonText(e.target.value)} className="resize-none h-24" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCancelPrompt(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => { if (cancelPrompt) cancelPrompt.onContinue(cancelReasonText); }} disabled={!cancelReasonText.trim()}>Continue</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div >
  );
}