"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useLocations } from "@/hooks/useLocation";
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
import { Check, ChevronsUpDown } from "lucide-react";
import { cn, generateTableId } from "@/lib/utils";
import {
  Building2, CheckCircle2, Loader2, Plus,
  Trash2, Calendar as CalendarIcon, User, MapPin, Mail, Phone,
  Briefcase,
  LocateIcon,
  FileText,
  ArrowRightCircle,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MdAttachEmail } from "react-icons/md";
import { toast } from "sonner";
import { Editor } from "primereact/editor";
import DOMPurify from "isomorphic-dompurify";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { DateRangeFilter } from "@/components/DateRangeFilter";

// ─── Interfaces ──────────────────────────────────────────────────────────────

interface NavItem {
  title: string;
  url: string;
  _id?: string;
  children?: NavItem[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const LEAD_SOURCES_STATIC = ["Website", "Referral", "Cold Call", "Exhibition", "Social Media", "Other"];
const LEAD_STATUSES = ["New", "In Progress", "Converted", "Cancelled"] as const;
type LeadStatus = typeof LEAD_STATUSES[number];

const STATUS_STYLES: Record<LeadStatus, string> = {
  "New": "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  "Converted": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Cancelled": "bg-red-50 text-red-600 border-red-200",
};

const EMPTY_FORM = {
  companyName: "", gstNo: "", clientName: "",
  contactNumber: "", email: "", location: "",
  existingClientId: "", product: "",
  leadSource: "",
  referenceName: "",
  referenceNumber: "",
  inquiryDate: new Date().toISOString().split("T")[0],
  assignedTo: "",
  status: "New" as LeadStatus,
  notes: "",
  cancelReason: "",
};

const EMPTY_QUOTATION_FORM = {
  leadId: "",
  existingClientId: "",
  productReference: "",
  project: "",
  quotationDate: new Date().toISOString().split("T")[0],
  clientInfo: "",
  requirement: "",
  projectScopeDescription: "",
  commercial: 0 as number | string,
  timeline: "",
  paymentTerms: "",
  otherTerms: "",
  letterhead: "No",
  sentVia: "Email",
  quotationStatus: "Sent",
};

// ─── API helpers ──────────────────────────────────────────────────────────────

const fetchLeads = async (params: Record<string, any>) => {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`/api/leads?${query}`);
  if (!res.ok) throw new Error("Failed to fetch leads");
  return res.json();
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status as LeadStatus] ?? "bg-slate-100 text-slate-600 border-slate-200";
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

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LeadsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [isNewClient, setIsNewClient] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelPrompt, setCancelPrompt] = useState<{ lead: any; onContinue: (reason: string) => void } | null>(null);
  const [cancelReasonText, setCancelReasonText] = useState("");
  const [viewLead, setViewLead] = useState<any>(null);
  const [editLead, setEditLead] = useState<any>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [convertOpen, setConvertOpen] = useState(false);
  const [quotationForm, setQuotationForm] = useState(EMPTY_QUOTATION_FORM);

  // Follow-up States
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [followUpRemarks, setFollowUpRemarks] = useState("");
  const [followUpOutcome, setFollowUpOutcome] = useState("Pending");
  const [followUpDate, setFollowUpDate] = useState<Date | undefined>(new Date());
  const [nextFollowUpDate, setNextFollowUpDate] = useState<Date | undefined>(undefined);

  const { data: locationsData, isLoading: locationsLoading } = useLocations();
  const [locationOpen, setLocationOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ from?: string; to?: string }>({});
  const [editLocationOpen, setEditLocationOpen] = useState(false);

  const set = (patch: Partial<typeof EMPTY_FORM>) => setForm((f) => ({ ...f, ...patch }));
  const setQ = (patch: Partial<typeof EMPTY_QUOTATION_FORM>) => setQuotationForm((f) => ({ ...f, ...patch }));
  const resetForm = () => { setIsNewClient(true); setForm(EMPTY_FORM); };

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ["leads", { search, statusFilter, page, startDate: dateRange.from, endDate: dateRange.to }],
    queryFn: () => fetchLeads({
      search,
      status: statusFilter,
      page,
      limit: 10,
      startDate: dateRange.from,
      endDate: dateRange.to
    }),
  });

  console.log("Leads data:", data);

  const { data: clientsData } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const res = await fetch("/api/client");
      if (!res.ok) throw new Error("Failed to fetch clients");
      return res.json();
    },
  });

  const { data: sourcesData } = useQuery({
    queryKey: ["leadsource"],
    queryFn: async () => {
      const res = await fetch("/api/lead-source");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const { data: navData, isLoading: navLoading } = useQuery<NavItem[]>({
    queryKey: ["navbar-data"],
    queryFn: async () => {
      const res = await fetch("/api/navbar");
      if (!res.ok) throw new Error("Failed to fetch navbar");
      const json = await res.json();
      return Array.isArray(json) ? json : (json.items || []);
    },
  });

  const leadSourceOptions: { _id: string; name: string }[] = sourcesData?.data?.length
    ? sourcesData.data.map((src: any) => ({
      _id: src._id,
      name: src.sourceName,
    }))
    : LEAD_SOURCES_STATIC.map((s) => ({ _id: s, name: s }));

  // Mutations
  const createMutation = useMutation({
    mutationFn: async () => {
      let clientId = form.existingClientId;

      if (isNewClient) {
        const res = await fetch("/api/client", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            companyName: form.companyName,
            gstNo: form.gstNo,
            clientName: form.clientName,
            clientNotes: form.notes,
            contactNumber: form.contactNumber,
            email: form.email,
            location: form.location,
          }),
        });
        if (!res.ok) throw new Error("Failed to create client");
        const d = await res.json();
        clientId = d._id || d.client?._id;
      }

      const payload: any = {
        clientReference: clientId,
        sourceReference: form.leadSource,
        referenceName: form.referenceName,
        referenceNumber: form.referenceNumber,
        inquiryDate: form.inquiryDate,
        notes: form.notes,
        assignedTo: form.assignedTo,
        leadStatus: form.status,
        productReference: getProductPath(form.product), // Storing the ID/Title selected
      };

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create lead");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leads"] }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, cancelReason }: { id: string; status: string; cancelReason?: string }) => {
      const payload: any = { leadStatus: status };
      if (cancelReason !== undefined) payload.cancelReason = cancelReason;

      const res = await fetch(`/api/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: (data) => {
      toast.success("Lead updated successfully");
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setCancelPrompt(null);
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async (overrideForm?: typeof EMPTY_FORM) => {
      const formToSubmit = overrideForm || editForm;
      const res = await fetch(`/api/leads/${editLead._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientReference: formToSubmit.existingClientId,
          sourceReference: formToSubmit.leadSource,
          referenceName: formToSubmit.referenceName,
          referenceNumber: formToSubmit.referenceNumber,
          inquiryDate: formToSubmit.inquiryDate,
          notes: formToSubmit.notes,
          assignedTo: formToSubmit.assignedTo,
          leadStatus: formToSubmit.status,
          productReference: getProductPath(formToSubmit.product),
          cancelReason: formToSubmit.cancelReason,
        }),
      });

      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setEditLead(null);
      setCancelPrompt(null);
      setCancelReasonText("");
    },
  });


  // ─── Convert Lead to Quotation mutation ────────────────────────────────────
  const convertToQuotationMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        lead: quotationForm.leadId || undefined,
        client: quotationForm.existingClientId,
        productReference: quotationForm.productReference,
        project: quotationForm.project,
        quotationDate: quotationForm.quotationDate,
        clientInfo: quotationForm.clientInfo,
        requirement: quotationForm.requirement,
        projectScopeDescription: quotationForm.projectScopeDescription,
        commercial: Number(quotationForm.commercial),
        timeline: quotationForm.timeline,
        paymentTerms: quotationForm.paymentTerms,
        otherTerms: quotationForm.otherTerms,
        letterhead: quotationForm.letterhead,
        sentVia: quotationForm.sentVia,
        quotationStatus: quotationForm.quotationStatus,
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
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setConvertOpen(false);
      setViewLead(null);
      setQuotationForm(EMPTY_QUOTATION_FORM);
      toast.success("Quotation created! Lead marked as Converted.");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const followUpMutation = useMutation({
    mutationFn: async ({ id, remarks, outcome, followup_Date, nextFollowUpDate }: { id: string; remarks: string; outcome: string; followup_Date?: string; nextFollowUpDate?: string }) => {
      const res = await fetch(`/api/leads/${id}/followup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remarks, outcome, followup_Date, nextFollowUpDate }),
      });
      if (!res.ok) throw new Error("Failed to save follow-up");
      return res.json();
    },
    onSuccess: (updatedLead) => {
      toast.success("Follow-up recorded");
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setFollowUpOpen(false);
      setFollowUpRemarks("");
      setFollowUpOutcome("Pending");
      setFollowUpDate(new Date());
      setNextFollowUpDate(undefined);

      // Update the local viewLead state if currently viewing the same lead
      if (viewLead?._id === updatedLead._id) {
        setViewLead(updatedLead);
      }
    },
    onError: (err: any) => toast.error(err.message),
  });

  const getProductPath = (selectedId: string) => {
    if (!navData) return "Select product";

    for (const parent of navData) {
      for (const child of (parent.children || [])) {
        // Check if child itself is the selection
        if ((child._id || child.url) === selectedId) {
          return `${parent.title} > ${child.title}`;
        }
        // Check grandchildren
        for (const grandchild of (child.children || [])) {
          if ((grandchild._id || grandchild.url) === selectedId) {
            return `${parent.title} > ${child.title} > ${grandchild.title}`;
          }
        }
      }
    }
    return selectedId; // Fallback
  };

  const isFormValid = isNewClient
    ? !!form.companyName && !!form.inquiryDate && !!form.leadSource
    : !!form.existingClientId && !!form.inquiryDate && !!form.leadSource;

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await fetch("/api/users/");
      const data = await res.json();
      return data;
    },
  });

  const userOptions = usersData?.users?.map((u: any) => ({
    _id: u._id,
    name: u.name || u.email || "Unnamed User",
    email: u.email,
  })) || [];

  const getUserName = (userId: string) => {
    const user = userOptions.find((u: any) => u._id === userId);
    return user ? user.name : "Unassigned";
  };


  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500 py-6">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leads Management</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track, manage, and convert your business inquiries.
          </p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-sm whitespace-nowrap">
                <Plus className="h-4 w-4" /> Create New Lead
              </Button>
            </DialogTrigger>

            <DialogContent className="!max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 border-none shadow-2xl bg-white">
              <DialogHeader className="px-8 py-5 border-b bg-slate-50/60 sticky top-0 z-10">
                <DialogTitle className="text-lg font-bold flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  Create New Lead
                </DialogTitle>
              </DialogHeader>

              <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                {/* ── LEFT: Client Info ── */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-800">Client Information</p>
                    <label className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md cursor-pointer select-none">
                      <Checkbox checked={isNewClient} onCheckedChange={(v) => setIsNewClient(!!v)} />
                      <span className="text-xs font-bold text-blue-600">New Client?</span>
                    </label>
                  </div>

                  {isNewClient ? (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="grid grid-cols-2 gap-3">
                        <FieldGroup label="Company Name *">
                          <Input value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} placeholder="Acme Corp" />
                        </FieldGroup>
                        <FieldGroup label="GST / Tax No.">
                          <Input value={form.gstNo} onChange={(e) => set({ gstNo: e.target.value })} placeholder="27AABCU9603R1ZX" />
                        </FieldGroup>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <FieldGroup label="Contact Person">
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <Input className="pl-8" value={form.clientName} onChange={(e) => set({ clientName: e.target.value })} placeholder="John Doe" />
                          </div>
                        </FieldGroup>
                        <FieldGroup label="Mobile Number">
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <Input className="pl-8" value={form.contactNumber} onChange={(e) => set({ contactNumber: e.target.value })} placeholder="+91 98765 43210" />
                          </div>
                        </FieldGroup>
                        <FieldGroup label="Email">
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <Input className="pl-8" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="client@example.com" />
                          </div>
                        </FieldGroup>
                        <FieldGroup label="Location">
                          <Popover open={locationOpen} onOpenChange={setLocationOpen}>
                            <PopoverTrigger asChild>
                              <div className="relative w-full">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 z-10" />
                                <Input
                                  placeholder="Type or select location..."
                                  value={form.location}
                                  onChange={(e) => set({ location: e.target.value })}
                                  className="pl-8 pr-10"
                                />
                                <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 shrink-0 opacity-50 z-10" />
                              </div>
                            </PopoverTrigger>
                            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                              <Command>
                                <CommandInput placeholder="Search location..." />
                                <CommandList>
                                  <CommandEmpty>No location found. Typing custom...</CommandEmpty>
                                  <CommandGroup>
                                    {Array.isArray(locationsData) && locationsData.map((loc: any) => (
                                      <CommandItem
                                        key={loc._id}
                                        value={loc.locationName}
                                        onSelect={(currentValue) => {
                                          set({ location: currentValue });
                                          setLocationOpen(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            form.location === loc.locationName ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        {loc.locationName}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FieldGroup>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                      <FieldGroup label="Select Existing Client *">
                        <Select value={form.existingClientId} onValueChange={(v) => set({ existingClientId: v })}>
                          <SelectTrigger className="w-full h-10 w-full">
                            <SelectValue placeholder="Search & select a client..." />
                          </SelectTrigger>
                          <SelectContent>
                            {clientsData?.clients?.map((c: any) => (
                              <SelectItem key={c._id} value={c._id}>
                                {c.companyName || c.Company_Name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FieldGroup>
                    </div>
                  )}
                </div>
                {/* ── RIGHT: Lead Details ── */}
                <div className="space-y-5">

                  {/* Product */}
                  <FieldGroup label="Product / Service Inquiry *">
                    <Select
                      value={form.product}
                      onValueChange={(v) => set({ product: v })}
                    >
                      <SelectTrigger className="w-full h-10 w-full bg-white border-slate-200">
                        <SelectValue placeholder={navLoading ? "Loading..." : "Select product"}>
                          {form.product && (
                            <span className="text-xs font-medium truncate">
                              {getProductPath(form.product)}
                            </span>
                          )}
                        </SelectValue>
                      </SelectTrigger>

                      <SelectContent className="max-h-[400px]">
                        {navData?.map((parent, idx) => (
                          <SelectGroup key={idx}>
                            <SelectLabel className="bg-slate-100/60 text-blue-700 font-semibold px-2 py-1.5">
                              {parent.title}
                            </SelectLabel>

                            {parent.children?.map((child, idx) => (
                              <div key={idx} className="ml-2 border-l pl-2">
                                <SelectItem value={child._id || child.url || child.title}>
                                  {child.title}
                                </SelectItem>

                                {child.children?.map((grandchild, idx) => (
                                  <SelectItem
                                    key={idx}
                                    value={grandchild._id || grandchild.url || grandchild.title}
                                    className="pl-6 text-xs text-muted-foreground"
                                  >
                                    {grandchild.title}
                                  </SelectItem>
                                ))}
                              </div>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                  </FieldGroup>

                  {/* Lead Assignment + Status */}
                  <div className="grid grid-cols-2 gap-4">
                    <FieldGroup label="Assigned To">
                      <Select
                        value={form.assignedTo}
                        onValueChange={(v) => set({ assignedTo: v })}
                      >
                        <SelectTrigger className="w-full h-10">
                          <SelectValue placeholder={usersLoading ? "Loading users..." : "Select user"} />
                        </SelectTrigger>

                        <SelectContent>
                          {userOptions.length > 0 ? (
                            userOptions.map((user: any) => (
                              <SelectItem key={user._id} value={user._id}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{user.name}</span>
                                </div>
                              </SelectItem>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-sm text-muted-foreground">
                              No users found
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                    </FieldGroup>

                    <FieldGroup label="Status">
                      <Select
                        value={form.status}
                        onValueChange={(v: LeadStatus) => set({ status: v })}
                      >
                        <SelectTrigger className="w-full h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LEAD_STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              <StatusBadge status={s} />
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FieldGroup>
                  </div>

                  {/* Date + Source */}
                  <div className="grid grid-cols-2 gap-4">
                    <FieldGroup label="Enquiry Date *">
                      <div className="relative">
                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                        <Input
                          type="date"
                          className="pl-8"
                          value={form.inquiryDate}
                          onChange={(e) => set({ inquiryDate: e.target.value })}
                        />
                      </div>
                    </FieldGroup>

                    <FieldGroup label="Lead Source *">
                      <Select
                        value={form.leadSource}
                        onValueChange={(v) => set({ leadSource: v })}
                      >
                        <SelectTrigger className="w-full h-10">
                          <SelectValue placeholder="Select lead source" />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Lead Source</SelectLabel>
                            {leadSourceOptions.map((src) => (
                              <SelectItem key={src._id} value={src.name}>
                                {src.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FieldGroup>
                  </div>

                  {/* Reference Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <FieldGroup label="Lead Ref. Name">
                      <Input
                        value={form.referenceName}
                        onChange={(e) => set({ referenceName: e.target.value })}
                        placeholder="Reference Person Name"
                      />
                    </FieldGroup>
                    <FieldGroup label="Lead Ref. Ph. No.">
                      <Input
                        value={form.referenceNumber}
                        onChange={(e) => set({ referenceNumber: e.target.value })}
                        placeholder="Reference Phone Number"
                      />
                    </FieldGroup>
                  </div>

                  {/* Notes */}
                  <div className="border-t pt-4">
                    <FieldGroup label="Internal Notes">
                      <Editor
                        value={form.notes}
                        onTextChange={(e) => set({ notes: e.htmlValue || "" })}
                        style={{ height: "120px" }}
                      />
                    </FieldGroup>
                  </div>

                </div>
              </div>

              <DialogFooter className="px-8 py-5 bg-slate-50 border-t flex items-center gap-3">
                <Button variant="outline" onClick={() => { setOpen(false); resetForm(); }}>Cancel</Button>
                <Button onClick={() => createMutation.mutate()} className="bg-blue-600 hover:bg-blue-700 px-8" disabled={createMutation.isPending || !isFormValid}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Lead"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Status Filter Dropdown */}
      <div className="flex items-center gap-2 pb-2 border-b">
        <DateRangeFilter
          value={dateRange as any}
          onChange={(range: any) => {
            setDateRange(range);
            setPage(1);
          }}
        />
        <span className="text-sm font-medium text-muted-foreground">Filter by status:</span>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">
              All {data?.totalItems ? `(${data.totalItems})` : ''}
            </SelectItem>
            {LEAD_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status} {data?.statusCounts?.[status] ? `(${data.statusCounts[status]})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/* ── Table & List Logic ── */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold text-xs py-3">ID</TableHead>
              <TableHead className="font-bold text-xs py-3">Client</TableHead>
              <TableHead className="font-bold text-xs py-3">Reference</TableHead>
              <TableHead className="font-bold text-xs py-3">Notes</TableHead>
              <TableHead className="font-bold text-xs py-3">Source</TableHead>
              <TableHead className="font-bold text-xs py-3">Status</TableHead>
              <TableHead className="font-bold text-xs py-3">Assigned To</TableHead>
              <TableHead className="font-bold text-xs py-3">Inquiry Date</TableHead>
              <TableHead className="font-bold text-xs py-3 text-right pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>

            {isLoading ? (
              <TableRow><TableCell colSpan={9} className="h-24 text-center"><Loader2 className="animate-spin inline mr-2 h-4 w-4" />Loading...</TableCell></TableRow>
            ) : data?.leads?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  No leads found for the selected filters.
                </TableCell>
              </TableRow>
            ) : data?.leads?.map((lead: any, index: number) => (
              <TableRow key={lead._id} className="group hover:bg-muted/30 transition-colors">
                <TableCell className="font-mono text-xs font-semibold text-red-600">{generateTableId("lead", index)}</TableCell>
                <TableCell className="font-semibold text-sm">{lead.clientReference?.companyName || "N/A"}</TableCell>
                <TableCell>
                  {lead.referenceName || lead.referenceNumber ? (
                    <div className="flex flex-col text-[10px] leading-tight text-slate-600">
                      <span className="font-bold text-blue-600">{lead.referenceName || "-"}</span>
                      <span>{lead.referenceNumber || "-"}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground" title={lead.notes}>{lead.notes || "-"}</TableCell>
                <TableCell><Badge variant="outline">{lead.sourceReference || "Other"}</Badge></TableCell>
                <TableCell>
                  <Select
                    defaultValue={lead.leadStatus}
                    onValueChange={(v) => {
                      if (v === "Cancelled") {
                        setCancelReasonText(lead.cancelReason || "");
                        setCancelPrompt({
                          lead: lead,
                          onContinue: (reason) => {
                            updateStatusMutation.mutate({ id: lead._id, status: v, cancelReason: reason });
                          }
                        });
                      } else {
                        updateStatusMutation.mutate({ id: lead._id, status: v });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full h-8 w-[130px] border-none shadow-none"><StatusBadge status={lead.leadStatus} /></SelectTrigger>
                    <SelectContent>
                      {LEAD_STATUSES.map(s => <SelectItem key={s} value={s}><StatusBadge status={s} /></SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  {lead.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                        {getUserName(lead.assignedTo)?.charAt(0)}
                      </div>
                      <div className="flex flex-col leading-tight">
                        <span className="text-sm font-medium">
                          {getUserName(lead.assignedTo)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell>
                  {format(new Date(lead.inquiryDate), "dd MMM yyyy")}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex justify-end gap-2">

                    {/* VIEW */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewLead(lead)}
                    >
                      View
                    </Button>

                    {/* EDIT */}
                    <Button
                      onClick={() => {
                        setEditLead(lead);

                        setEditForm({
                          companyName: lead.clientReference?.companyName || "",
                          gstNo: lead.clientReference?.gstNo || "",
                          clientName: lead.clientReference?.clientName || "",
                          contactNumber: lead.clientReference?.contactNumber || "",
                          email: lead.clientReference?.email || "",
                          location: lead.clientReference?.location || "",
                          existingClientId: lead.clientReference?._id || "",
                          product: lead.productReference || "",
                          leadSource: lead.sourceReference || "",
                          referenceName: lead.referenceName || "",
                          referenceNumber: lead.referenceNumber || "",
                          inquiryDate: lead.inquiryDate?.split("T")[0] || "",
                          assignedTo: lead.assignedTo || "",
                          status: lead.leadStatus || "New",
                          notes: lead.notes || "",
                          cancelReason: lead.cancelReason || "",
                        });
                      }}
                      variant="outline"
                      className="text-blue-500 bg-blue-400"
                      size="sm"
                    >
                      Edit
                    </Button>

                    {/* DELETE */}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeleteId(lead._id)}
                    >
                      Delete
                    </Button>

                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-red-600">Confirm Delete</DialogTitle>
            </DialogHeader>

            <p className="text-sm text-muted-foreground">
              This action cannot be undone.
            </p>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>

              <Button
                variant="destructive"
                onClick={() => {
                  if (deleteId) deleteMutation.mutate(deleteId);
                  setDeleteId(null);
                }}
              >
                {deleteMutation.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={!!viewLead} onOpenChange={() => setViewLead(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Lead Details</DialogTitle>
            </DialogHeader>

            {viewLead && (
              <div className="space-y-4 text-sm">
                <div className="space-y-2">
                  <p><strong>Client:</strong> {viewLead.clientReference?.companyName}</p>
                  <p><strong>Contact:</strong> {viewLead.clientReference?.clientName || "-"}</p>
                  <p><strong>Email:</strong> {viewLead.clientReference?.email || "-"}</p>
                  <p><strong>Phone:</strong> {viewLead.clientReference?.contactNumber || "-"}</p>
                  <p><strong>Source:</strong> {viewLead.sourceReference}</p>
                  <p><strong>Product:</strong> {viewLead.productReference || "-"}</p>
                  <p>
                    <strong>Status:</strong>{" "}
                    <span className={viewLead.leadStatus === "Cancelled" ? "text-destructive font-semibold" : ""}>
                      {viewLead.leadStatus}
                    </span>
                  </p>
                  <p><strong>Assigned:</strong> {getUserName(viewLead.assignedTo)}</p>
                  <p><strong>Date:</strong> {new Date(viewLead.inquiryDate).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}</p>

                  <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100/50 space-y-2">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Reference Information</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-[10px] text-slate-500 font-medium">Ref. Name</p>
                        <p className="font-semibold text-blue-900">{viewLead.referenceName || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-medium">Ref. Phone</p>
                        <p className="font-semibold text-blue-900">{viewLead.referenceNumber || "N/A"}</p>
                      </div>
                    </div>
                  </div>

                  <p><strong>Internal Notes:</strong></p>
                  <div
                    className="p-3 bg-slate-50 rounded-md border border-slate-100 text-slate-700 whitespace-pre-wrap quill-content"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(viewLead.notes || "No notes provided.") }}
                  />
                </div>

                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Follow-up History <span className="text-xs font-normal text-muted-foreground ml-1">({viewLead.followUps?.length || 0}/4)</span></h4>
                    <Button
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 gap-1.5 text-xs text-white"
                      disabled={viewLead.followUps?.length >= 4}
                      onClick={() => {
                        setFollowUpRemarks("");
                        setFollowUpOutcome("Pending");
                        setFollowUpDate(new Date());
                        setNextFollowUpDate(undefined);
                        setFollowUpOpen(true);
                      }}
                    >
                      <Plus className="h-3 w-3" /> Add Follow-up
                    </Button>
                  </div>

                  {viewLead.followUps?.length >= 4 && (
                    <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-700">
                      <strong>Limit Reached:</strong> Maximum 4 follow-ups allowed. The lead will be auto-cancelled 2 days after the 4th follow-up if not converted.
                    </div>
                  )}

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {!viewLead.followUps?.length ? (
                      <p className="text-muted-foreground text-xs italic py-4 text-center">No follow-up history yet.</p>
                    ) : (
                      viewLead.followUps.slice().reverse().map((f: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border rounded-lg space-y-2 relative group hover:bg-slate-100 transition-colors">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">
                              {new Date(f.followup_Date).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                              })}
                            </span>
                            <Badge variant="outline" className={`text-[9px] uppercase font-bold py-0 h-4 ${f.outcome === "Converted" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                              f.outcome === "Cancelled" ? "bg-red-50 text-red-700 border-red-200" :
                                "bg-blue-50 text-blue-700 border-blue-200"
                              }`}>
                              {f.outcome}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">{f.remarks}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {viewLead.leadStatus !== "Converted" && viewLead.leadStatus !== "Cancelled" && (
                  <div className="pt-3 border-t">
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 gap-2 text-white"
                      onClick={() => {
                        setQuotationForm({
                          ...EMPTY_QUOTATION_FORM,
                          leadId: viewLead._id,
                          existingClientId: viewLead.clientReference?._id || "",
                          productReference: viewLead.productReference || "",
                          clientInfo: viewLead.notes || "",
                        });
                        setConvertOpen(true);
                      }}
                    >
                      <ArrowRightCircle className="h-4 w-4" />
                      Convert to Quotation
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
            {viewLead && (
              <div className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-md">
                  <p className="text-sm font-semibold text-blue-800">
                    Lead: <span className="font-mono">{viewLead.clientReference?.companyName}</span>
                  </p>
                  <p className="text-xs text-blue-600">Product: {viewLead.productReference || "N/A"}</p>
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
                      <SelectItem value="Converted">Converted (Lead Won)</SelectItem>
                      <SelectItem value="Cancelled">Cancelled (Lead Lost)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1.5">* Selecting Converted or Cancelled will also update the lead status.</p>
                </FieldGroup>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setFollowUpOpen(false)}>Cancel</Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={!followUpRemarks.trim() || followUpMutation.isPending}
                onClick={() => {
                  if (viewLead) {
                    followUpMutation.mutate({
                      id: viewLead._id,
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

        {/* ── Convert to Quotation Dialog ── */}
        <Dialog open={convertOpen} onOpenChange={(v) => { setConvertOpen(v); if (!v) setQuotationForm(EMPTY_QUOTATION_FORM); }}>
          <DialogContent className="max-w-4xl! w-[95vw] max-h-[90vh] overflow-y-auto p-0 border-none shadow-2xl bg-white">
            <DialogHeader className="px-8 py-5 border-b bg-linear-to-r from-emerald-50 to-teal-50 sticky top-0 z-10">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <ArrowRightCircle className="w-5 h-5 text-emerald-600" />
                Convert Lead to Quotation
              </DialogTitle>
              <p className="text-xs text-emerald-700 mt-1">
                Creating a quotation will automatically mark this lead as <strong>Converted</strong>.
              </p>
            </DialogHeader>

            <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
              {/* LEFT COLUMN */}
              <div className="space-y-4">
                <FieldGroup label="Client *">
                  <Select value={quotationForm.existingClientId} onValueChange={(v) => setQ({ existingClientId: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a client..." />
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
                  <Select value={quotationForm.productReference} onValueChange={(v) => setQ({ productReference: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select product">
                        {quotationForm.productReference && getProductPath(quotationForm.productReference)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {navData?.map((parent: any, idx: number) => (
                        <SelectGroup key={idx}>
                          <SelectLabel className="bg-slate-100/60 text-blue-700 font-semibold px-2 py-1.5">
                            {parent.title}
                          </SelectLabel>
                          {parent.children?.map((child: any, i: number) => (
                            <div key={i} className="ml-2 border-l pl-2">
                              <SelectItem value={child._id || child.url || child.title}>{child.title}</SelectItem>
                              {child.children?.map((gc: any, it: number) => (
                                <SelectItem key={it} value={gc._id || gc.url || gc.title} className="pl-6 text-xs text-muted-foreground">
                                  {gc.title}
                                </SelectItem>
                              ))}
                            </div>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                <div className="grid grid-cols-2 gap-3">
                  <FieldGroup label="Quotation Date">
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <Input
                        type="date"
                        className="pl-8"
                        value={quotationForm.quotationDate}
                        onChange={(e) => setQ({ quotationDate: e.target.value })}
                      />
                    </div>
                  </FieldGroup>
                  <FieldGroup label="Commercial Value *">
                    <Input
                      type="number"
                      min="0"
                      value={quotationForm.commercial}
                      onChange={(e) => setQ({ commercial: e.target.value })}
                      placeholder="e.g. 50000"
                    />
                  </FieldGroup>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FieldGroup label="Sent Via">
                    <Select value={quotationForm.sentVia} onValueChange={(v) => setQ({ sentVia: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Email">Email</SelectItem>
                        <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup label="Letterhead?">
                    <Select value={quotationForm.letterhead} onValueChange={(v) => setQ({ letterhead: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </FieldGroup>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-4">
                <FieldGroup label="Status">
                  <Select value={quotationForm.quotationStatus} onValueChange={(v) => setQ({ quotationStatus: v })}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Sent", "Follow-up", "Approved", "Converted", "Cancelled"].map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                <FieldGroup label="Client Info / Requirement">
                  <Input
                    value={quotationForm.clientInfo}
                    onChange={(e) => setQ({ clientInfo: e.target.value })}
                    placeholder="e.g. Need 3 pages website..."
                  />
                </FieldGroup>

                <FieldGroup label="Project Scope">
                  <Textarea
                    className="h-16 resize-none"
                    value={quotationForm.projectScopeDescription}
                    onChange={(e) => setQ({ projectScopeDescription: e.target.value })}
                    placeholder="Describe the scope..."
                  />
                </FieldGroup>

                <div className="grid grid-cols-2 gap-3">
                  <FieldGroup label="Timeline">
                    <Input
                      value={quotationForm.timeline}
                      onChange={(e) => setQ({ timeline: e.target.value })}
                      placeholder="e.g. 2 weeks"
                    />
                  </FieldGroup>
                  <FieldGroup label="Payment Terms">
                    <Input
                      value={quotationForm.paymentTerms}
                      onChange={(e) => setQ({ paymentTerms: e.target.value })}
                      placeholder="e.g. 50% Adv."
                    />
                  </FieldGroup>
                </div>

                <FieldGroup label="Other Terms">
                  <Input
                    value={quotationForm.otherTerms}
                    onChange={(e) => setQ({ otherTerms: e.target.value })}
                    placeholder="Any other terms..."
                  />
                </FieldGroup>
              </div>
            </div>

            <DialogFooter className="px-8 py-5 bg-slate-50 border-t flex items-center gap-3">
              <Button variant="outline" onClick={() => { setConvertOpen(false); setQuotationForm(EMPTY_QUOTATION_FORM); }}>
                Cancel
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 px-8 gap-2"
                disabled={convertToQuotationMutation.isPending || !quotationForm.existingClientId || !quotationForm.commercial}
                onClick={() => convertToQuotationMutation.mutate()}
              >
                {convertToQuotationMutation.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  : <><ArrowRightCircle className="w-4 h-4" /> Save & Convert Lead</>
                }
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!editLead} onOpenChange={() => setEditLead(null)}>
          <DialogContent className="max-w-5xl! w-[95vw] max-h-[90vh] overflow-y-auto p-0">

            <DialogHeader className="px-8 py-5 border-b bg-slate-50">
              <DialogTitle className="text-lg font-bold">
                Edit Lead
              </DialogTitle>
            </DialogHeader>

            <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">

              {/* LEFT - CLIENT */}
              <div className="space-y-4">

                <div className="grid grid-cols-2 gap-3">
                  <FieldGroup label="Company Name *">
                    <Input
                      value={editForm.companyName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, companyName: e.target.value })
                      }
                    />
                  </FieldGroup>

                  <FieldGroup label="GST / Tax No.">
                    <Input
                      value={editForm.gstNo}
                      onChange={(e) =>
                        setEditForm({ ...editForm, gstNo: e.target.value })
                      }
                    />
                  </FieldGroup>
                </div>

                <FieldGroup label="Contact Person">
                  <Input
                    value={editForm.clientName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, clientName: e.target.value })
                    }
                  />
                </FieldGroup>

                <FieldGroup label="Mobile Number">
                  <Input
                    value={editForm.contactNumber}
                    onChange={(e) =>
                      setEditForm({ ...editForm, contactNumber: e.target.value })
                    }
                  />
                </FieldGroup>

                <FieldGroup label="Email">
                  <Input
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                  />
                </FieldGroup>

                <FieldGroup label="Location">
                  <Popover open={editLocationOpen} onOpenChange={setEditLocationOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative w-full">
                        <Input
                          placeholder="Type or select location..."
                          value={editForm.location}
                          onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                          className="pr-10"
                        />
                        <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 shrink-0 opacity-50 z-10" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search location..." />
                        <CommandList>
                          <CommandEmpty>No location found. Typing custom...</CommandEmpty>
                          <CommandGroup>
                            {Array.isArray(locationsData) && locationsData.map((loc: any) => (
                              <CommandItem
                                key={loc._id}
                                value={loc.locationName}
                                onSelect={(currentValue) => {
                                  setEditForm({ ...editForm, location: currentValue });
                                  setEditLocationOpen(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    editForm.location === loc.locationName ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {loc.locationName}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </FieldGroup>

              </div>

              {/* RIGHT - LEAD */}
              <div className="space-y-5">

                {/* Product */}
                <FieldGroup label="Product">
                  <Select
                    value={editForm.product}
                    onValueChange={(v) =>
                      setEditForm({ ...editForm, product: v })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select product">
                        {editForm.product && getProductPath(editForm.product)}
                      </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      {navData?.map((parent, i) => (
                        <SelectGroup key={i}>
                          <SelectLabel>{parent.title}</SelectLabel>

                          {parent.children?.map((child, i) => (
                            <SelectItem
                              key={i}
                              value={child._id || child.url}
                            >
                              {child.title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                {/* Assigned */}
                <FieldGroup label="Assigned To">
                  <Select
                    value={editForm.assignedTo}
                    onValueChange={(v) =>
                      setEditForm({ ...editForm, assignedTo: v })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>

                    <SelectContent>
                      {userOptions.map((u: any) => (
                        <SelectItem key={u._id} value={u._id}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                {/* Status */}
                <FieldGroup label="Status">
                  <Select
                    value={editForm.status}
                    onValueChange={(v: LeadStatus) =>
                      setEditForm({ ...editForm, status: v })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LEAD_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                {/* Date */}
                <FieldGroup label="Enquiry Date">
                  <Input
                    type="date"
                    value={editForm.inquiryDate}
                    onChange={(e) =>
                      setEditForm({ ...editForm, inquiryDate: e.target.value })
                    }
                  />
                </FieldGroup>

                {/* Source */}
                <FieldGroup label="Lead Source">
                  <Select
                    value={editForm.leadSource}
                    onValueChange={(v) =>
                      setEditForm({ ...editForm, leadSource: v })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>

                    <SelectContent>
                      {leadSourceOptions.map((src: any) => (
                        <SelectItem key={src._id} value={src.name}>
                          {src.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FieldGroup>

                {/* Reference Details */}
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup label="Lead Ref. Name">
                    <Input
                      value={editForm.referenceName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, referenceName: e.target.value })
                      }
                      placeholder="Reference Person Name"
                    />
                  </FieldGroup>
                  <FieldGroup label="Lead Ref. Ph. No.">
                    <Input
                      value={editForm.referenceNumber}
                      onChange={(e) =>
                        setEditForm({ ...editForm, referenceNumber: e.target.value })
                      }
                      placeholder="Reference Phone Number"
                    />
                  </FieldGroup>
                </div>

                {/* Notes */}
                <FieldGroup label="Notes">
                  <Editor
                    value={editForm.notes}
                    onTextChange={(e) =>
                      setEditForm({ ...editForm, notes: e.htmlValue || "" })
                    }
                    style={{ height: "120px" }}
                  />
                </FieldGroup>

              </div>
            </div>

            <DialogFooter className="px-8 py-5 border-t">
              <Button variant="outline" onClick={() => setEditLead(null)}>
                Cancel
              </Button>

              <Button
                onClick={() => {
                  if (editForm.status === "Cancelled") {
                    setCancelReasonText(editForm.cancelReason || "");
                    setCancelPrompt({
                      lead: editLead,
                      onContinue: (reason) => {
                        const updatedForm = { ...editForm, cancelReason: reason };
                        setEditForm(updatedForm);
                        updateLeadMutation.mutate(updatedForm);
                      }
                    });
                  } else {
                    updateLeadMutation.mutate(editForm);
                  }
                }}
                disabled={updateLeadMutation.isPending}
              >
                {updateLeadMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>

          </DialogContent>
        </Dialog>

        <Dialog open={!!cancelPrompt} onOpenChange={(open) => { if (!open) setCancelPrompt(null); }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-red-600">Cancelling Lead...</DialogTitle>
            </DialogHeader>
            {cancelPrompt?.lead && (
              <div className="space-y-4">
                <div className="bg-red-50 p-3 rounded-md border border-red-100 text-sm mt-2">
                  <p><strong>Lead ID:</strong> {cancelPrompt.lead._id}</p>
                  <p><strong>Client:</strong> {cancelPrompt.lead.clientReference?.companyName || "N/A"}</p>
                </div>
                <div className="space-y-2 mt-4">
                  <Label>Reason for Cancellation</Label>
                  <Textarea
                    placeholder="Please provide a reason for cancelling this lead..."
                    value={cancelReasonText}
                    onChange={(e) => setCancelReasonText(e.target.value)}
                    className="resize-none h-24"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setCancelPrompt(null)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (cancelPrompt) cancelPrompt.onContinue(cancelReasonText);
                }}
                disabled={!cancelReasonText.trim()}
              >
                Continue
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}