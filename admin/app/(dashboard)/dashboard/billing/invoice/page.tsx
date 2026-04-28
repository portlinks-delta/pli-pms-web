"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Plus,
  Eye,
  Loader2,
  Search,
  Receipt,
  Clock,
  CheckCircle2,
  Layers,
  IndianRupee,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import InvoicePreview, {
  DEFAULT_TEMPLATE,
  type InvoiceTemplate,
  type InvoiceData,
} from "@/components/InvoicePreview";

// ─── Types ───────────────────────────────────────────────────────────────────

interface InvoiceRow {
  _id: string;
  projectName: string;
  client: {
    _id: string;
    companyName: string;
    clientName?: string;
    gstNo?: string;
    email?: string;
    contactNumber?: string;
    location?: string;
  };
  phase: string;
  amount: number;
  totalCosting: number;
  advancePaid: number;
  invoice: {
    _id: string;
    invoiceNumber: string;
    invoiceStatus: "Pending" | "Created";
    invoiceDate: string;
    dueDate: string;
    amount: number;
    totalCosting: number;
    advancePaid: number;
    gstPercent: number;
    totalAmount: number;
    notes: string;
  } | null;
  billingStatus?: string;
}

interface InvoiceStats {
  totalProjects: number;
  pending: number;
  created: number;
}

const EMPTY_FORM = {
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  amount: 0,
  totalCosting: 0,
  advancePaid: 0,
  gstPercent: 18,
  notes: "",
};

// ─── Page ────────────────────────────────────────────────────────────────────

const BILLING_STATUS_STYLE: Record<string, string> = {
  "Working On": "bg-gray-50 text-gray-600 border-gray-200",
  "Invoice Generated": "bg-blue-50 text-blue-600 border-blue-200",
  "Given to Client": "bg-indigo-50 text-indigo-600 border-indigo-200",
  "Receiving": "bg-purple-50 text-purple-600 border-purple-200",
  "Under Process": "bg-amber-50 text-amber-600 border-amber-200",
  "Received": "bg-emerald-50 text-emerald-600 border-emerald-200",
};

export default function InvoicePage() {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<"All" | "Pending" | "Created">("All");
  const [search, setSearch] = useState("");

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<InvoiceRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const set = (patch: Partial<typeof EMPTY_FORM>) =>
    setForm((f) => ({ ...f, ...patch }));

  // View dialog
  const [viewOpen, setViewOpen] = useState(false);
  const [viewRow, setViewRow] = useState<InvoiceRow | null>(null);

  // ─── Fetch Invoice Template Config ──────────────────────────────────────

  const { data: templateData } = useQuery<{ config: InvoiceTemplate }>({
    queryKey: ["invoice-config"],
    queryFn: async () => {
      const res = await fetch("/api/invoice-config");
      if (!res.ok) throw new Error("Failed to fetch invoice config");
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  const invoiceTemplate: InvoiceTemplate = templateData?.config
    ? { ...DEFAULT_TEMPLATE, ...templateData.config }
    : DEFAULT_TEMPLATE;

  // ─── Data Fetching ───────────────────────────────────────────────────────

  const { data, isLoading } = useQuery<{ rows: InvoiceRow[]; stats: InvoiceStats }>({
    queryKey: ["invoices", statusFilter],
    queryFn: async () => {
      const q = new URLSearchParams();
      if (statusFilter !== "All") q.set("invoiceStatus", statusFilter);
      const res = await fetch(`/api/invoice?${q.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch invoices");
      return res.json();
    },
  });

  const stats: InvoiceStats = data?.stats ?? { totalProjects: 0, pending: 0, created: 0 };

  // ─── Filtered Rows (local search) ───────────────────────────────────────

  let rows: InvoiceRow[] = data?.rows ?? [];
  if (search.trim()) {
    const s = search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.projectName?.toLowerCase().includes(s) ||
        r.client?.companyName?.toLowerCase().includes(s) ||
        r.invoice?.invoiceNumber?.toLowerCase().includes(s)
    );
  }

  // ─── Create Invoice Mutation ─────────────────────────────────────────────

  const createInvoice = useMutation({
    mutationFn: async () => {
      if (!selectedRow) return;
      const res = await fetch("/api/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedRow._id,
          clientId: selectedRow.client._id,
          invoiceDate: form.invoiceDate,
          dueDate: form.dueDate || undefined,
          amount: form.amount,
          totalCosting: form.totalCosting,
          advancePaid: form.advancePaid,
          gstPercent: form.gstPercent,
          notes: form.notes,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setCreateOpen(false);
      setSelectedRow(null);
      setForm(EMPTY_FORM);
      toast.success("Invoice created successfully!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateBillingStatus = useMutation({
    mutationFn: async ({ projectId, status }: { projectId: string; status: string }) => {
      const res = await fetch(`/api/project/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ "externalServices.0.billingStatus": status }),
      });
      if (!res.ok) throw new Error("Failed to update billing status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success("Billing status updated successfully!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  // ─── Helpers ─────────────────────────────────────────────────────────────

  const openCreate = (row: InvoiceRow) => {
    setSelectedRow(row);
    setForm({
      ...EMPTY_FORM,
      amount: row.amount,
      totalCosting: row.totalCosting,
      advancePaid: row.advancePaid
    });
    setCreateOpen(true);
  };

  const openView = (row: InvoiceRow) => {
    setViewRow(row);
    setViewOpen(true);
  };

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  // ─── Build InvoiceData for the preview ──────────────────────────────────

  const buildInvoiceData = (row: InvoiceRow): InvoiceData | undefined => {
    if (!row.invoice) return undefined;
    return {
      invoiceNumber: row.invoice.invoiceNumber,
      invoiceDate: row.invoice.invoiceDate,
      dueDate: row.invoice.dueDate,
      projectName: row.projectName,
      clientCompanyName: row.client?.companyName || "—",
      clientAddress: row.client?.location || "",
      clientGstNo: row.client?.gstNo || "",
      clientEmail: row.client?.email || "",
      phase: row.phase,
      amount: row.invoice.amount,
      totalCosting: row.invoice.totalCosting,
      advancePaid: row.invoice.advancePaid,
      gstPercent: row.invoice.gstPercent,
      totalAmount: row.invoice.totalAmount,
      notes: row.invoice.notes,
    };
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6 animate-in fade-in duration-500">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-violet-100 text-violet-700 rounded-lg">
            <Receipt className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Invoices</h1>
            <p className="text-sm text-slate-500">Billing › Invoice — Delivered & Go-Live projects</p>
          </div>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search project, client, invoice #"
            className="pl-10 h-9 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total */}
        <div className="bg-white border rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Projects</p>
            <p className="text-3xl font-bold text-slate-800">{stats.totalProjects}</p>
          </div>
        </div>
        {/* Pending */}
        <div className="bg-white border rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Pending Invoice</p>
            <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
          </div>
        </div>
        {/* Created */}
        <div className="bg-white border rounded-xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Created Invoice</p>
            <p className="text-3xl font-bold text-emerald-600">{stats.created}</p>
          </div>
        </div>
      </div>

      {/* ── Filter Tabs ── */}
      <div className="flex gap-2">
        {(["All", "Pending", "Created"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${statusFilter === f
              ? f === "Pending"
                ? "bg-amber-500 text-white border-amber-500 shadow-sm"
                : f === "Created"
                  ? "bg-emerald-500 text-white border-emerald-500 shadow-sm"
                  : "bg-violet-600 text-white border-violet-600 shadow-sm"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
          >
            {f}
            {f === "Pending" && (
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${statusFilter === "Pending" ? "bg-amber-400" : "bg-amber-100 text-amber-600"}`}>
                {stats.pending}
              </span>
            )}
            {f === "Created" && (
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${statusFilter === "Created" ? "bg-emerald-400" : "bg-emerald-100 text-emerald-700"}`}>
                {stats.created}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">ID</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Project Name</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Client</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Phase</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Amount</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Invoice #</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Billing Status</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Status</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={9} className="h-40 text-center text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin inline-block mr-2" />
                  Loading invoices…
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-40 text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No projects found for this filter.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row._id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-blue-600 font-medium">
                    {row._id.slice(-6).toUpperCase()}
                  </TableCell>
                  <TableCell className="font-medium text-slate-800 max-w-[180px] truncate">
                    {row.projectName}
                  </TableCell>
                  <TableCell className="text-slate-600 text-sm">
                    <div>{row.client?.companyName || "—"}</div>
                    {row.client?.clientName && (
                      <div className="text-xs text-slate-400">{row.client.clientName}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                      {row.phase}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold text-slate-700">
                    {fmtCurrency(row.amount)}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-600">
                    {row.invoice?.invoiceNumber || (
                      <span className="text-slate-300 italic">Not generated</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={row.billingStatus || "Working On"}
                      onValueChange={(v) => updateBillingStatus.mutate({ projectId: row._id, status: v })}
                    >
                      <SelectTrigger className={`w-full h-8 text-xs w-[140px] font-semibold border ${BILLING_STATUS_STYLE[row.billingStatus || "Working On"] || BILLING_STATUS_STYLE["Working On"]}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Working On">Working On</SelectItem>
                        <SelectItem value="Invoice Generated">Invoice Generated</SelectItem>
                        <SelectItem value="Given to Client">Given to Client</SelectItem>
                        <SelectItem value="Receiving">Receiving</SelectItem>
                        <SelectItem value="Under Process">Under Process</SelectItem>
                        <SelectItem value="Received">Received</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {row.invoice ? (
                      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
                        Created
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50">
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {row.invoice ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-3 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50 gap-1"
                        onClick={() => openView(row)}
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="h-7 px-3 text-xs bg-violet-600 hover:bg-violet-700 text-white gap-1"
                        onClick={() => openCreate(row)}
                      >
                        <Plus className="w-3 h-3" />
                        Create
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Create Invoice Dialog ── */}
      <Dialog
        open={createOpen}
        onOpenChange={(v) => {
          setCreateOpen(v);
          if (!v) { setSelectedRow(null); setForm(EMPTY_FORM); }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-violet-700">
              <Receipt className="w-5 h-5" />
              Create Invoice
            </DialogTitle>
          </DialogHeader>

          {selectedRow && (
            <div className="space-y-5 py-2">

              {/* Project + Client Info */}
              <div className="bg-slate-50 rounded-lg p-4 space-y-1 border">
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold">Project</span>
                  <p className="font-semibold text-slate-800">{selectedRow.projectName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold">Client</span>
                  <p className="text-slate-700">{selectedRow.client?.companyName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase font-semibold">Phase</span>
                  <p className="text-violet-700 font-medium text-sm">{selectedRow.phase}</p>
                </div>
                <div className="pt-2 border-t mt-1 grid grid-cols-2 gap-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Project Value</span>
                  <span className="text-right text-xs font-semibold">₹{selectedRow.totalCosting.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Advance Paid</span>
                  <span className="text-right text-xs text-emerald-600 font-semibold">- ₹{selectedRow.advancePaid.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-600 uppercase font-bold border-t pt-1">Remaining</span>
                  <span className="text-right text-xs font-bold border-t pt-1">₹{selectedRow.amount.toLocaleString()}</span>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Invoice Date
                  </Label>
                  <Input
                    type="date"
                    value={form.invoiceDate}
                    onChange={(e) => set({ invoiceDate: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Due Date
                  </Label>
                  <Input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => set({ dueDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Amount + GST */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" /> Amount (₹)
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.amount}
                    onChange={(e) => set({ amount: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">GST %</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={form.gstPercent}
                    onChange={(e) => set({ gstPercent: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Total Preview */}
              <div className="bg-violet-50 border border-violet-100 rounded-lg px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-violet-700">Total (incl. GST)</span>
                <span className="text-xl font-bold text-violet-800">
                  {fmtCurrency(Math.round(form.amount * (1 + form.gstPercent / 100)))}
                </span>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-slate-500 font-semibold">Notes (Optional)</Label>
                <Textarea
                  placeholder="Additional notes or payment terms…"
                  className="resize-none h-20"
                  value={form.notes}
                  onChange={(e) => set({ notes: e.target.value })}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button
              className="bg-violet-600 hover:bg-violet-700 text-white"
              disabled={!form.amount || createInvoice.isPending}
              onClick={() => createInvoice.mutate()}
            >
              {createInvoice.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" />Creating…</>
              ) : (
                <><Receipt className="w-4 h-4 mr-2" />Generate Invoice</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── View Invoice Dialog (Full Preview) ── */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <FileText className="w-5 h-5" />
              Invoice Preview
              {viewRow?.invoice && (
                <Badge className="ml-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs">
                  {viewRow.invoice.invoiceNumber}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {viewRow?.invoice && (
            <InvoicePreview
              template={invoiceTemplate}
              invoiceData={buildInvoiceData(viewRow)}
              showPrintButton
            />
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
