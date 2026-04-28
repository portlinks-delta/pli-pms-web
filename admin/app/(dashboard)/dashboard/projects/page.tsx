"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
  Briefcase, Plus, Loader2, Search, ArrowRight,
  TrendingUp, Calendar, AlertCircle, PlayCircle, Settings
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { generateTableId } from "@/lib/utils";
import { Editor } from "primereact/editor";
import { HoldProjectModal } from "@/components/projects/HoldProjectModal";

// ─── Interfaces ──────────────────────────────────────────────────────────────

const EMPTY_PROJECT_FORM = {
  projectName: "",
  quotation: "none",
  client: "",
  product: "",
  priority: "Normal",
  pipelineStatus: "Active",
  // Start details
  phase: "UAT Phase", // default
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

export default function ProjectsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [pipelineFilter, setPipelineFilter] = useState("All");

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT_FORM);
  const set = (patch: Partial<typeof EMPTY_PROJECT_FORM>) => setForm((f) => ({ ...f, ...patch }));

  const [holdOpen, setHoldOpen] = useState(false);
  const [holdTargetProject, setHoldTargetProject] = useState<any>(null);

  // Data Fetching
  const { data, isLoading } = useQuery({
    queryKey: ["projects", { search, pipelineFilter }],
    queryFn: async () => {
      const q = new URLSearchParams();
      if (pipelineFilter !== "All") q.set("pipelineStatus", pipelineFilter);
      const res = await fetch(`/api/project?${q.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  const { data: clientsData } = useQuery({ queryKey: ["clients"], queryFn: async () => (await fetch("/api/client")).json() });
  const { data: quotientsData } = useQuery({ queryKey: ["quotations"], queryFn: async () => (await fetch("/api/quotation")).json() });
  const { data: navData } = useQuery({ queryKey: ["navbar-data"], queryFn: async () => (await fetch("/api/navbar")).json() });

  const getProductPath = (selectedId: string) => {
    const dataArr = Array.isArray(navData) ? navData : navData?.items || [];
    for (const parent of dataArr) {
      for (const child of (parent.children || [])) {
        if ((child._id || child.url) === selectedId) return `${parent.title} > ${child.title}`;
        for (const gc of (child.children || [])) {
          if ((gc._id || gc.url) === selectedId) return `${parent.title} > ${child.title} > ${gc.title}`;
        }
      }
    }
    return selectedId;
  };

  const getInitialBreakdown = (timeline: string, terms: string, totalCosting: number = 0) => {
    const years = parseInt(timeline.split(' ')[0]) || 1;
    const count = (timeline === "Custom") ? 1 : years;

    return Array.from({ length: count }, (_, i) => ({
      label: `Year ${i + 1}`,
      amount: i === 0 ? totalCosting : 0,
    }));
  };

  const handleTimelineOrTermsChange = (field: 'renewalTimeline' | 'paymentTerms', value: string) => {
    const newForm = { ...form, [field]: value };
    const timeline = newForm.renewalTimeline;
    const terms = newForm.paymentTerms;

    const years = parseInt(timeline.split(' ')[0]) || 1;
    const count = (timeline === "Custom") ? 1 : years;

    const newBreakdown = Array.from({ length: count }, (_, i) => {
      const existing = form.costBreakdown?.[i];
      return {
        label: `Year ${i + 1}`,
        amount: existing ? existing.amount : (i === 0 ? (Number(form.costing) || 0) : 0),
      };
    });

    set({ ...newForm, costBreakdown: newBreakdown });
  };

  const createProject = useMutation({
    mutationFn: async () => {
      const payload: any = {
        projectName: form.projectName,
        client: form.client,
        product: form.product,
        priority: form.priority,
        pipelineStatus: form.pipelineStatus,
        startDetails: {
          phase: form.phase,
          requirement: form.requirement,
          projectScopeDescription: form.projectScopeDescription,
          reportType: form.reportType,
          costing: Number(form.costing),
          assignedPerson: form.assignedPerson,
          startDate: form.startDate ? new Date(form.startDate) : undefined,
          endDate: form.endDate ? new Date(form.endDate) : undefined,
        },
        projectRenewal: {
          renewalTimeline: form.renewalTimeline,
          paymentTerms: form.paymentTerms,
          costBreakdown: form.costBreakdown,
        }
      };
      if (form.quotation !== "none") payload.quotation = form.quotation;

      const res = await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create project");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      setAddOpen(false);
      setForm(EMPTY_PROJECT_FORM);
      toast.success("Project created successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });


  const onPipelineChange = async (project: any, newStatus: string) => {
    if (newStatus === "On Hold") {
      setHoldTargetProject(project);
      setHoldOpen(true);
    } else {
      try {
        await fetch(`/api/project/${project._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pipelineStatus: newStatus }),
        });
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.success("Pipeline status updated");
      } catch (e) {
        toast.error("Failed to update status");
      }
    }
  };

  // Filter local search 
  let displayedProjects = data?.projects || [];
  if (search) {
    const s = search.toLowerCase();
    displayedProjects = displayedProjects.filter((p: any) =>
      p._id.toLowerCase().includes(s) ||
      p.projectName?.toLowerCase().includes(s) ||
      p.client?.companyName?.toLowerCase().includes(s)
    );
  }

  const counts = data?.counts || { UAT: 0, DEPLOYMENT: 0, DELIVERY: 0, GOLIVE: 0 };

  return (
    <div className="container mx-auto space-y-6 animate-in fade-in duration-500 py-6">

      {/* ── Header & Search ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-6">
          <h1 className="text-3xl font-bold flex items-center gap-3 tracking-tight">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-lg"><Briefcase className="w-6 h-6" /></span>
            Projects
          </h1>
          <div className="relative w-[320px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by ID, Name or Company"
              className="pl-10 h-10 bg-white"
              value={search} onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select value={pipelineFilter} onValueChange={setPipelineFilter}>
            <SelectTrigger className="w-full w-[150px] h-10 bg-white"><SelectValue placeholder="Pipeline" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Pipeline</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="On Hold">On Hold</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={addOpen} onOpenChange={(v) => { setAddOpen(v); if (!v) setForm(EMPTY_PROJECT_FORM); }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 gap-2 h-10">
                <Plus className="h-4 w-4" /> Add Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl! max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create New Project</DialogTitle></DialogHeader>
              <div className="grid grid-cols-1 gap-6 py-4">

                {/* Quotation Reference */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Quotation Reference (Optional)</Label>
                  <Select value={form.quotation} onValueChange={(v) => {
                    const q = quotientsData?.quotations?.find((x: any) => x._id === v);
                    if (q) {
                      set({
                        quotation: v,
                        client: q.client?._id,
                        product: q.productReference || "",
                        costing: q.commercial || 0,
                        costBreakdown: getInitialBreakdown("1 year", "Yearly", q.commercial || 0),
                        requirement: q.requirement || ""
                      });
                    } else {
                      set({ quotation: v });
                    }
                  }}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select Quotation..." /></SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      <SelectItem value="none">None</SelectItem>
                      {quotientsData?.quotations?.map((q: any) => (
                        <SelectItem key={q._id} value={q._id}>{q.client?.companyName} - {q.productReference} (₹{q.commercial})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Project Name */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Project Name *</Label>
                  <Input value={form.projectName} onChange={(e) => set({ projectName: e.target.value })} placeholder="Enterprise Project..." />
                </div>

                {/* Client */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Client *</Label>
                  <Select value={form.client} onValueChange={(v) => set({ client: v })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select Client" /></SelectTrigger>
                    <SelectContent>
                      {clientsData?.clients?.map((c: any) => <SelectItem key={c._id} value={c._id}>{c.companyName || c.clientName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {/* Product */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Product *</Label>
                  <Select value={form.product} onValueChange={(v) => set({ product: v })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select product">
                      {form.product && getProductPath(form.product)}
                    </SelectValue></SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {Array.isArray(navData) || navData?.items ? (Array.isArray(navData) ? navData : navData.items).map((parent: any, idx: number) => (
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
                      )) : null}
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Priority</Label>
                  <Select value={form.priority} onValueChange={(v) => set({ priority: v })}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Initial Phase */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Initial Phase</Label>
                  <Input value={form.phase} onChange={(e) => set({ phase: e.target.value })} />
                </div>

                {/* Timeline & Terms */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Renewal Timeline</Label>
                    <Select value={form.renewalTimeline} onValueChange={(v) => handleTimelineOrTermsChange('renewalTimeline', v)}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1 year">1 Year</SelectItem>
                        <SelectItem value="2 year">2 Years</SelectItem>
                        <SelectItem value="3 year">3 Years</SelectItem>
                        <SelectItem value="Custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Payment Terms</Label>
                    <Select value={form.paymentTerms} onValueChange={(v) => handleTimelineOrTermsChange('paymentTerms', v)}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="One-Time">One-Time</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Dynamic Cost Breakdown */}
                {form.costBreakdown?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-bold uppercase text-slate-500">Cost Breakdown</Label>
                      <Badge variant="secondary" className="text-[10px]">
                        Total: ₹{form.costBreakdown.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border max-h-[250px] overflow-y-auto">
                      {form.costBreakdown.map((item, index) => {
                        const divisor = form.paymentTerms === "Monthly" ? 12 : form.paymentTerms === "Quarterly" ? 4 : 1;
                        const installment = (Number(item.amount) || 0) / divisor;

                        return (
                          <div key={index} className="space-y-1.5 bg-white p-2 rounded border shadow-sm">
                            <Label className="text-[10px] font-bold uppercase text-slate-400">{item.label}</Label>
                            <Input
                              type="number"
                              min="0"
                              value={item.amount || ''}
                              onChange={(e) => {
                                const newBreakdown = [...form.costBreakdown];
                                newBreakdown[index].amount = Number(e.target.value);
                                const total = newBreakdown.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
                                set({ costBreakdown: newBreakdown, costing: total });
                              }}
                              className="h-8 text-sm"
                              placeholder="Amount"
                            />
                            {divisor > 1 && (
                              <p className="text-[10px] text-slate-500 italic">
                                {form.paymentTerms} installment: ₹{installment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Assigned To */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Assigned To</Label>
                  <Input value={form.assignedPerson} onChange={(e) => set({ assignedPerson: e.target.value })} placeholder="Name..." />
                </div>

                {/* Start Date */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Start Date *</Label>
                  <Input type="date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
                </div>

                {/* End Date */}
                <div className="space-y-1.5"><Label className="text-xs uppercase text-slate-500 font-semibold">Est. End Date</Label>
                  <Input type="date" value={form.endDate} onChange={(e) => set({ endDate: e.target.value })} />
                </div>

                {/* Requirement - Full Width */}
                <div className="space-y-1.5 md:col-span-2"><Label className="text-xs uppercase text-slate-500 font-semibold">Requirement</Label>
                  <Editor
                    value={form.requirement}
                    onTextChange={(e) => set({ requirement: e.htmlValue || "" })}
                    style={{ height: "120px" }}
                  />
                </div>

              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => createProject.mutate()} disabled={!form.projectName || !form.client || !form.product || createProject.isPending}>
                  {createProject.isPending ? "Creating..." : "Save Project"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>


      {/* ── Data Table ── */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">ID</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Project Name</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Company : Client</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">All Staff</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Priority</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Pipeline</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Phase</TableHead>
              <TableHead className="font-bold text-xs py-3 text-slate-500 uppercase">Start Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={8} className="h-32 text-center text-slate-500"><Loader2 className="w-5 h-5 animate-spin inline-block mr-2" /> Loading projects...</TableCell></TableRow>
            ) : displayedProjects.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="h-32 text-center text-slate-500">No projects found.</TableCell></TableRow>
            ) : displayedProjects.map((p: any, index: number) => (
              <TableRow
                key={p._id}
                className="group hover:bg-slate-50 cursor-pointer"
                onClick={() => router.push(`/dashboard/projects/${p._id}`)}
              >
                <TableCell className="font-mono text-xs font-semibold text-emerald-600">
                  {generateTableId("project", index)}
                </TableCell>
                <TableCell className="font-medium text-slate-800">
                  {p.projectName}
                </TableCell>
                <TableCell className="text-slate-600 text-sm">
                  {p.client?.companyName || "-"} <span className="text-slate-400 mx-1">:</span> {p.client?.clientName || "-"}
                </TableCell>
                <TableCell className="text-slate-600 text-sm">
                  {p.startDetails?.assignedPerson || "Unassigned"}
                </TableCell>
                <TableCell>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${p.priority === 'High' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {p.priority}
                  </span>
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Select value={p.pipelineStatus} onValueChange={(v) => onPipelineChange(p, v)}>
                    <SelectTrigger className={`w-full h-7 text-xs font-semibold border shadow-none focus:ring-0 ${p.pipelineStatus === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                      p.pipelineStatus === 'On Hold' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                        'bg-red-50 text-red-600 border-red-200'
                      }`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                    {p.startDetails?.phase || "Unspecified"}
                  </span>
                </TableCell>
                <TableCell className="text-slate-600 text-sm">
                  {p.startDetails?.startDate ? new Date(p.startDetails.startDate).toLocaleDateString('en-GB') : "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ── Hold Modal ── */}
      <HoldProjectModal
        open={holdOpen}
        onOpenChange={setHoldOpen}
        project={holdTargetProject}
      />
    </div >
  );
}
