"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowLeft, CheckCircle2, AlertCircle, Settings, Plus, XCircle, CalendarCheck, CircleDollarSign, User, Phone, ArrowRightCircle, FileText, Receipt, Rocket, MessageSquareText, ChevronDown, ChevronUp, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import DOMPurify from "isomorphic-dompurify";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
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
      const d = new Date(startDate);
      d.setFullYear(d.getFullYear() + yi);
      periods.push({ label: yearLabel, date: d, amount: yearAmount });
    } else if (terms === "Monthly") {
      for (let m = 0; m < 12; m++) {
        const d = new Date(startDate);
        d.setMonth(d.getMonth() + yi * 12 + m);
        periods.push({ label: `${yearLabel} · Month ${m + 1}`, date: d, amount: yearAmount / 12 });
      }
    } else if (terms === "Quarterly") {
      for (let q = 0; q < 4; q++) {
        const d = new Date(startDate);
        d.setMonth(d.getMonth() + yi * 12 + q * 3);
        periods.push({ label: `${yearLabel} · Q${q + 1}`, date: d, amount: yearAmount / 4 });
      }
    }

    for (const period of periods) {
      let remaining = period.amount;
      if (remainingAdvance > 0) {
        const deduct = Math.min(remainingAdvance, remaining);
        remainingAdvance -= deduct;
        remaining -= deduct;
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

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  // State for Modals
  const [editOpen, setEditOpen] = useState(false);
  const [terminateOpen, setTerminateOpen] = useState(false);
  const [activePhaseUpdate, setActivePhaseUpdate] = useState<"UAT" | "Deployment" | "Delivery" | "Go-Live" | null>(null);
  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [addHoldOpen, setAddHoldOpen] = useState(false);
  const [revertConfirmTarget, setRevertConfirmTarget] = useState<"UAT" | "Deployment" | null>(null);
  const [phaseChangeReason, setPhaseChangeReason] = useState("");

  // Tab state
  const [activeTab, setActiveTab] = useState("overview");

  // Forms
  const [editForm, setEditForm] = useState<any>({});
  const [termForm, setTermForm] = useState({ exitType: "Cancelled", stage: "UAT Phase", reason: "" });
  const [uatForm, setUatForm] = useState({ uatStatus: "Pending", uatDate: "", feedback: "" });
  const [depForm, setDepForm] = useState({ deploymentStatus: "Pending", deploymentDate: "", remarks: "" });
  const [delForm, setDelForm] = useState({ deliveryStatus: "Pending", deliveryDate: "" });
  const [goForm, setGoForm] = useState({ paymentSchedule: "Monthly", renewalRate: 0, userWiseRate: 0, goLiveDate: "" });
  const [srvForm, setSrvForm] = useState({ serviceName: "", inquiryDate: "", deliveryDate: "", amount: 0, billingStatus: "Working", paymentTimeline: "", paymentTerms: "Monthly" });
  const [holdForm, setHoldForm] = useState({ reason: "", startDate: new Date().toISOString().split('T')[0], endDate: "" });

  // Remarks
  const [newRemarkText, setNewRemarkText] = useState("");
  const [showAllRemarks, setShowAllRemarks] = useState(false);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: async () => {
      const res = await fetch(`/api/project/${id}`);
      if (!res.ok) throw new Error("Failed to fetch project");
      return res.json();
    },
  });

  // Fetch invoice for this project to check if it exists
  const { data: invoiceData } = useQuery({
    queryKey: ["project-invoice", id],
    queryFn: async () => {
      const res = await fetch(`/api/invoice?projectId=${id}`);
      if (!res.ok) return null;
      const data = await res.json();
      const row = data.rows?.find((r: any) => r._id === id);
      return row?.invoice || null;
    },
    enabled: !!id,
  });

  const hasInvoice = !!invoiceData;

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch(`/api/project/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project-invoice", id] });
      toast.success("Project updated successfully");
      setEditOpen(false);
      setTerminateOpen(false);
      setActivePhaseUpdate(null);
      setAddServiceOpen(false);
      setAddHoldOpen(false);
      setNewRemarkText("");
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Add remark mutation (uses remarkText directly)
  const addRemarkMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await fetch(`/api/project/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remarkText: text }),
      });
      if (!res.ok) throw new Error("Failed to add remark");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      toast.success("Remark added");
    },
    onError: (err: any) => toast.error(err.message),
  });

  // Generate Invoice mutation
  const generateInvoiceMutation = useMutation({
    mutationFn: async () => {
      if (!project) throw new Error("Project not loaded");
      const amount = (project.startDetails?.costing || 0) - (project.startDetails?.advancePayment || 0);
      const res = await fetch("/api/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: id,
          clientId: project.client?._id,
          invoiceDate: new Date().toISOString().split("T")[0],
          amount,
          totalCosting: project.startDetails?.costing || 0,
          advancePaid: project.startDetails?.advancePayment || 0,
          gstPercent: 18,
          notes: "",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to generate invoice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project-invoice", id] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      toast.success("Invoice generated successfully!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const markPaymentMutation = useMutation({
    mutationFn: async ({ label, amount, dueDate }: { label: string; amount: number; dueDate: Date }) => {
      const res = await fetch(`/api/project/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          $push: {
            "projectRenewal.completedPayments": {
              label,
              amount,
              dateCollected: dueDate,
            }
          }
        }),
      });
      if (!res.ok) throw new Error("Failed to mark payment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      toast.success("Payment marked as collected!");
    },
    onError: (err: any) => toast.error(err.message),
  });

  useEffect(() => {
    if (project) {
      setEditForm({
        projectName: project.projectName || "",
        priority: project.priority || "Normal",
        pipelineStatus: project.pipelineStatus || "Active",
        assignedPerson: project.startDetails?.assignedPerson || "",
        reportType: project.startDetails?.reportType || "Overview",
        costing: project.startDetails?.costing || 0,
        startDate: project.startDetails?.startDate ? new Date(project.startDetails.startDate).toISOString().split('T')[0] : "",
        endDate: project.startDetails?.endDate ? new Date(project.startDetails.endDate).toISOString().split('T')[0] : "",
        renewalTimeline: project.projectRenewal?.renewalTimeline || "1 year",
        paymentTerms: project.projectRenewal?.paymentTerms || "Yearly",
        advancePayment: project.projectRenewal?.advancePayment || 0,
        costBreakdown: project.projectRenewal?.costBreakdown || [],
      });
      setTermForm(prev => ({ ...prev, stage: project.startDetails?.phase || "UAT Phase" }));
      setUatForm({
        uatStatus: project.uat?.uatStatus || "Pending",
        uatDate: project.uat?.uatDate ? new Date(project.uat.uatDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        feedback: project.uat?.feedback || ""
      });
      setDepForm({
        deploymentStatus: project.deployment?.deploymentStatus || "Pending",
        deploymentDate: project.deployment?.deploymentDate ? new Date(project.deployment.deploymentDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        remarks: project.deployment?.remarks || ""
      });
      setDelForm({
        deliveryStatus: project.delivery?.deliveryStatus || "Pending",
        deliveryDate: project.delivery?.deliveryDate ? new Date(project.delivery.deliveryDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      });
      setGoForm({
        paymentSchedule: project.goLive?.paymentSchedule || "Monthly",
        renewalRate: project.goLive?.renewalRate || 0,
        userWiseRate: project.goLive?.userWiseRate || 0,
        goLiveDate: project.goLive?.goLiveDate ? new Date(project.goLive.goLiveDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      });
    }
  }, [project, editOpen, activePhaseUpdate, terminateOpen]);

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  if (!project) return <div className="p-6 text-center text-red-500 font-bold">Project not found</div>;

  const p = project;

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

  const handleEditSubmit = () => {
    const oldPipeline = p.pipelineStatus;
    const newPipeline = editForm.pipelineStatus;

    const totalCosting = editForm.costBreakdown?.reduce((acc: number, curr: any) => acc + (Number(curr.amount) || 0), 0) || 0;
    updateMutation.mutate({
      projectName: editForm.projectName,
      priority: editForm.priority,
      pipelineStatus: editForm.pipelineStatus,
      "startDetails.assignedPerson": editForm.assignedPerson,
      "startDetails.reportType": editForm.reportType,
      "startDetails.costing": totalCosting,
      "startDetails.startDate": editForm.startDate ? new Date(editForm.startDate) : undefined,
      "startDetails.endDate": editForm.endDate ? new Date(editForm.endDate) : undefined,
      projectRenewal: {
        renewalTimeline: editForm.renewalTimeline,
        paymentTerms: editForm.paymentTerms,
        advancePayment: Number(editForm.advancePayment) || 0,
        costBreakdown: editForm.costBreakdown,
      }
    });
  };

  const handleTerminateSubmit = () => {
    const oldPipeline = p.pipelineStatus;
    const exitType = termForm.exitType;
    const reason = termForm.reason;
    updateMutation.mutate({
      pipelineStatus: "Closed",
      termination: {
        exitType: termForm.exitType,
        stage: termForm.stage,
        reason: termForm.reason,
        dateTime: new Date()
      }
    });
  };

  const handleServiceSubmit = () => {
    updateMutation.mutate({
      $push: {
        externalServices: {
          serviceName: srvForm.serviceName,
          inquiryDate: srvForm.inquiryDate ? new Date(srvForm.inquiryDate) : new Date(),
          deliveryDate: srvForm.deliveryDate ? new Date(srvForm.deliveryDate) : undefined,
          amount: Number(srvForm.amount),
          billingStatus: srvForm.billingStatus,
          paymentTimeline: srvForm.paymentTimeline,
          paymentTerms: srvForm.paymentTerms,
          statusDate: new Date()
        }
      }
    });
  };

  // New handler for phase revert actions
  const handlePhaseRevert = (targetPhase: "UAT" | "Deployment") => {
    const payload: any = {
      phaseChangeReason: phaseChangeReason
    };
    const oldPhase = p.startDetails?.phase || "UAT Phase";

    if (targetPhase === "UAT") {
      // Reverting Deployment -> UAT
      payload["startDetails.phase"] = "UAT Phase";
      payload["deployment.deploymentStatus"] = "Pending";
    } else if (targetPhase === "Deployment") {
      // Reverting Delivery -> Deployment
      payload["startDetails.phase"] = "Deployment Phase";
      payload["delivery.deliveryStatus"] = "Pending";
    }

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setRevertConfirmTarget(null);
        setPhaseChangeReason("");
      }
    });
  };

  const handlePhaseSubmit = () => {
    const payload: any = {};
    const oldPhase = p.startDetails?.phase || "UAT Phase";
    let newPhase = oldPhase;

    if (activePhaseUpdate === "UAT") {
      payload["uat.uatStatus"] = uatForm.uatStatus;
      payload["uat.uatDate"] = uatForm.uatDate ? new Date(uatForm.uatDate) : new Date();
      payload["uat.feedback"] = uatForm.feedback;
      if (uatForm.uatStatus === "Approved" && oldPhase === "UAT Phase") {
        payload["startDetails.phase"] = "Deployment Phase";
        newPhase = "Deployment Phase";
      }
    } else if (activePhaseUpdate === "Deployment") {
      payload["deployment.deploymentStatus"] = depForm.deploymentStatus;
      payload["deployment.deploymentDate"] = depForm.deploymentDate ? new Date(depForm.deploymentDate) : new Date();
      payload["deployment.remarks"] = depForm.remarks;
      if (depForm.deploymentStatus === "Success" && oldPhase === "Deployment Phase") {
        payload["startDetails.phase"] = "Delivery Phase";
        newPhase = "Delivery Phase";
      }
    } else if (activePhaseUpdate === "Delivery") {
      payload["delivery.deliveryStatus"] = delForm.deliveryStatus;
      payload["delivery.deliveryDate"] = delForm.deliveryDate ? new Date(delForm.deliveryDate) : new Date();
      if (delForm.deliveryStatus === "Delivered" && oldPhase === "Delivery Phase") {
        payload["startDetails.phase"] = "Go-Live Phase";
        newPhase = "Go-Live Phase";
      }
    }

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setPhaseChangeReason("");
        setActivePhaseUpdate(null);
      }
    });
  };

  const handleAddRemark = () => {
    if (!newRemarkText.trim()) return;
    addRemarkMutation.mutate(newRemarkText.trim());
  };

  const handleAddHold = () => {
    const entry = {
      reason: holdForm.reason,
      startDate: holdForm.startDate ? new Date(holdForm.startDate) : new Date(),
      endDate: holdForm.endDate ? new Date(holdForm.endDate) : null,
      status: holdForm.endDate ? "Resolved" : "Active"
    };
    updateMutation.mutate({ $push: { holdHistory: entry } }, {
      onSuccess: () => {
        setAddHoldOpen(false);
        setHoldForm({ reason: "", startDate: new Date().toISOString().split('T')[0], endDate: "" });
      }
    });
  };

  const handleEndHold = (index: number) => {
    const holdHistory = [...(p.holdHistory || [])];
    holdHistory[index] = { ...holdHistory[index], endDate: new Date(), status: "Resolved" };
    updateMutation.mutate({ holdHistory });
  };

  // Calculate progress metrics for UI
  const phases = ["UAT Phase", "Deployment Phase", "Delivery Phase", "Go-Live Phase"];
  const currentPhase = p.startDetails?.phase || "UAT Phase";
  const progressIndex = phases.indexOf(currentPhase);
  const progressPercent = ((progressIndex + 1) / phases.length) * 100;

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  // Remarks handling - sorted newest first
  const remarks: Array<{ text: string; createdAt: string }> = [...(p.remarks || [])].reverse();
  const displayedRemarks = showAllRemarks ? remarks : remarks.slice(0, 5);

  // Hold history
  const holdHistory: Array<any> = p.holdHistory || [];

  return (
    <div className="min-h-screen bg-muted/30 pb-8">
      {/* ── Standard Header ── */}
      <div className="bg-background border-b sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-md shadow-sm"
                onClick={() => router.push("/dashboard/projects/converted")}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight">
                    {p.projectName}
                  </h1>
                  <Badge className={`h-5 border-none ${p.pipelineStatus === 'Active' ? 'bg-emerald-500 text-white hover:bg-emerald-600' : p.pipelineStatus === 'On Hold' ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-red-500 text-white hover:bg-red-600'}`}>
                    {p.pipelineStatus}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-medium text-blue-600 bg-blue-50/50 px-2 py-0.5 rounded-md border border-blue-100/50">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    {p.startDetails?.phase}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-9 font-medium"
                onClick={() => setEditOpen(true)}
              >
                <Settings className="w-4 h-4 mr-2" />
                Config
              </Button>

              {p.pipelineStatus === 'Active' && p.startDetails?.phase !== 'Go-Live Phase' && (
                <>
                  <Button
                    className="h-9 font-medium"
                    onClick={() => {
                      setPhaseChangeReason("");
                      setActivePhaseUpdate(
                        p.startDetails?.phase === "Deployment Phase" ? "Deployment" :
                        p.startDetails?.phase === "Delivery Phase" ? "Delivery" : "UAT"
                      );
                    }}
                  >
                    Update Phase
                  </Button>
                  {/* Revert button */}
                  {p.startDetails?.phase === "Deployment Phase" && (
                    <Button
                      variant="outline"
                      className="h-9 ml-2"
                      onClick={() => {
                        setPhaseChangeReason("");
                        setRevertConfirmTarget("UAT");
                      }}
                    >
                      Revert to UAT
                    </Button>
                  )}
                  {p.startDetails?.phase === "Delivery Phase" && (
                    <Button
                      variant="outline"
                      className="h-9 ml-2"
                      onClick={() => {
                        setPhaseChangeReason("");
                        setRevertConfirmTarget("Deployment");
                      }}
                    >
                      Revert to Deployment
                    </Button>
                  )}
                </>
              )}

              {p.delivery?.deliveryStatus === 'Delivered' && !p.goLive?.goLiveDate && (
                <Button
                  className="h-9 font-medium bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                  disabled={updateMutation.isPending}
                  onClick={() => {
                    const oldPhase = p.startDetails?.phase || "Delivery Phase";
                    updateMutation.mutate({
                      "goLive.goLiveDate": new Date(),
                      "startDetails.phase": "Go-Live Phase",
                    });
                  }}
                >
                  {updateMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Going Live…</>
                  ) : (
                    <><Rocket className="w-4 h-4" /> Go Live</>
                  )}
                </Button>
              )}

              {p.startDetails?.phase === 'Go-Live Phase' && !hasInvoice && (
                <Button
                  className="h-9 font-medium bg-violet-600 hover:bg-violet-700 text-white gap-2"
                  disabled={generateInvoiceMutation.isPending}
                  onClick={() => generateInvoiceMutation.mutate()}
                >
                  {generateInvoiceMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
                  ) : (
                    <><Receipt className="w-4 h-4" /> Generate Invoice</>
                  )}
                </Button>
              )}

              {p.startDetails?.phase === 'Go-Live Phase' && hasInvoice && (
                <Badge className="h-9 px-3 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50 flex items-center gap-1.5 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Invoice #{invoiceData?.invoiceNumber}
                </Badge>
              )}
            </div>
          </div>

          {/* ── Standard Progress Tracker ── */}
          <div className="mt-6 relative">
            <div className="absolute top-[14px] left-0 w-full h-1 bg-muted rounded-full" />
            <div
              className="absolute top-[14px] left-0 h-1 bg-primary rounded-full transition-all duration-1000 ease-in-out"
              style={{ width: `${progressPercent}%` }}
            />
            <div className="relative z-50 flex justify-between">
              {phases.map((ph, idx) => (
                <div key={ph} className="flex flex-col items-center">
                  <div className={`z-10 w-7 h-7 rounded-full border-2 bg- flex items-center justify-center transition-all duration-500 ${idx <= progressIndex
                    ? 'border-primary text-primary'
                    : 'border-muted text-muted-foreground'
                    }`}>
                    {idx < progressIndex ? (
                      <CheckCircle2 className="w-7 h-7 bg-green-400 rounded-full border-2" />
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
                    )}
                  </div>
                  <span className={`mt-2 z-50 text-xs font-bold uppercase transition-colors ${idx <= progressIndex ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                    {ph.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-6">
        {/* Tab Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="hold-history" className="flex items-center gap-1">
              <History className="w-3.5 h-3.5" /> Hold History
            </TabsTrigger>
            <TabsTrigger value="external-services">External Services</TabsTrigger>
            <TabsTrigger value="remarks">Remarks</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Main Content */}
              <div className="lg:col-span-8 space-y-4">
                {/* Requirement Highlights */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="py-4 flex flex-row items-center gap-3">
                      <div className="p-2 bg-primary/10 text-primary rounded-md">
                        <Plus className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-bold uppercase tracking-tight">Core Requirement</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div
                        className="text-sm text-muted-foreground leading-relaxed quill-content"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(p.startDetails?.requirement || "The project requirement hasn't been explicitly defined yet.") }}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="py-4 flex flex-row items-center gap-3">
                      <div className="p-2 bg-primary/10 text-primary rounded-md">
                        <CircleDollarSign className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-bold uppercase tracking-tight">Strategic Scope</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div
                        className="text-sm text-muted-foreground leading-relaxed quill-content"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(p.startDetails?.projectScopeDescription || "Comprehensive project deployment including standard configurations.") }}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Phase Activity Log */}
                <Card>
                  <CardHeader className="py-4 border-b">
                    <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                      <div className="w-1.5 h-4 bg-primary rounded-full" />
                      Execution Timeline & Logs
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 grid md:grid-cols-2 gap-8 relative">
                    <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-px bg-muted -translate-x-1/2" />

                    {/* UAT Phase Card */}
                    <div className="space-y-4 group">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">01. UAT</h4>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setActivePhaseUpdate("UAT")}>
                          <Settings className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="p-4 rounded-md bg-muted/50 border space-y-3">
                        <div className="flex justify-between items-center">
                          <Badge variant="outline" className={p.uat?.uatStatus === 'Approved' ? 'bg-background text-primary border-primary' : ''}>
                            {p.uat?.uatStatus || 'Pending'}
                          </Badge>
                          <span className="text-xs font-mono text-muted-foreground">
                            {p.uat?.uatDate ? new Date(p.uat.uatDate).toLocaleDateString() : '--'}
                          </span>
                        </div>
                        {p.uat?.feedback && (
                          <div className="text-sm text-muted-foreground italic border-l-2 pl-3">
                            "{p.uat.feedback}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Deployment Phase Card */}
                    <div className="space-y-4 group">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">02. Deployment</h4>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setActivePhaseUpdate("Deployment")}>
                          <Settings className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="p-4 rounded-md bg-muted/50 border space-y-3">
                        <div className="flex justify-between items-center">
                          <Badge variant="outline" className={p.deployment?.deploymentStatus === 'Success' ? 'bg-background text-primary border-primary' : ''}>
                            {p.deployment?.deploymentStatus || 'Pending'}
                          </Badge>
                          <span className="text-xs font-mono text-muted-foreground">
                            {p.deployment?.deploymentDate ? new Date(p.deployment.deploymentDate).toLocaleDateString() : '--'}
                          </span>
                        </div>
                        {p.deployment?.remarks && (
                          <div className="text-sm text-muted-foreground italic border-l-2 pl-3">
                            "{p.deployment.remarks}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Delivery Card */}
                    <div className="space-y-4 group">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">03. Handover</h4>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setActivePhaseUpdate("Delivery")}>
                          <Settings className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="p-4 rounded-md bg-muted/50 border">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-bold">{p.delivery?.deliveryStatus || 'In Progress'}</span>
                          <span className="text-xs font-mono text-muted-foreground">
                            {p.delivery?.deliveryDate ? new Date(p.delivery.deliveryDate).toLocaleDateString() : '--'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Go-Live Subscription Card */}
                    <div className="space-y-4 group">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase">04. Go-Live</h4>
                      </div>
                      <div className="p-4 rounded-md bg-muted/50 border space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-bold">{p.goLive?.paymentSchedule || 'Not Configured'}</span>
                          <span className="text-xs font-mono text-muted-foreground">
                            {p.goLive?.goLiveDate ? new Date(p.goLive.goLiveDate).toLocaleDateString() : '--'}
                          </span>
                        </div>
                        {p.goLive?.renewalRate > 0 && (
                          <div className="pt-2 border-t flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">Renewal Rate</span>
                            <span className="font-bold">{fmtCurrency(p.goLive.renewalRate)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Renewal Schedule (only if Go-Live) */}
                {p.startDetails?.phase === "Go-Live Phase" && p.projectRenewal?.costBreakdown?.length > 0 && (
                  <Card>
                    <CardHeader className="py-4 border-b bg-muted/20">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                          <CalendarCheck className="w-4 h-4 text-primary" />
                          Renewal Schedule
                        </CardTitle>
                        <Badge variant="outline">{p.projectRenewal.paymentTerms}</Badge>
                      </div>
                    </CardHeader>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs font-bold uppercase">Period</TableHead>
                          <TableHead className="text-xs font-bold uppercase">Due Date</TableHead>
                          <TableHead className="text-xs font-bold uppercase text-right">Amount</TableHead>
                          <TableHead className="text-xs font-bold uppercase text-center">Status</TableHead>
                          <TableHead className="text-xs font-bold uppercase text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {generateRenewalSchedule(p).map((inst) => (
                          <TableRow key={inst.id}>
                            <TableCell className="text-sm font-medium">{inst.label}</TableCell>
                            <TableCell className="text-sm text-muted-foreground font-mono">
                              {inst.dueDate.toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-sm font-bold text-right">
                              {fmtCurrency(inst.remainingAmount === 0 ? inst.totalAmount : inst.remainingAmount)}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant={inst.status === 'Paid' ? 'default' : 'outline'} className="text-xs">
                                {inst.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {inst.status !== 'Paid' && inst.status !== 'Advance Applied' ? (
                                hasInvoice ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs"
                                    onClick={() => markPaymentMutation.mutate({ label: inst.label, amount: inst.remainingAmount, dueDate: inst.dueDate })}
                                    disabled={markPaymentMutation.isPending}
                                  >
                                    <CircleDollarSign className="w-3.5 h-3.5 mr-1" />
                                    Collect
                                  </Button>
                                ) : (
                                  <span className="text-[10px] text-amber-600 font-medium italic">Invoice required</span>
                                )
                              ) : (
                                <div className="flex items-center gap-1 justify-end text-primary font-bold text-xs">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Paid
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4 space-y-4">
                {/* Financial Dashboard Widget */}
                <Card className="bg-primary text-primary-foreground shadow-lg border-none">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold uppercase opacity-70">Total Project Value</p>
                        <CircleDollarSign className="w-4 h-4 opacity-70" />
                      </div>
                      <h2 className="text-3xl font-bold tracking-tight">
                        {fmtCurrency(p.startDetails?.costing || 0)}
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-4 bg-primary-foreground/10 rounded-lg border border-primary-foreground/10">
                        <p className="text-xs font-bold uppercase opacity-70 mb-1">Advance</p>
                        <p className="text-lg font-bold">{fmtCurrency(p.projectRenewal?.advancePayment || 0)}</p>
                      </div>
                      <div className="p-4 bg-primary-foreground/10 rounded-lg border border-primary-foreground/10">
                        <p className="text-xs font-bold uppercase opacity-70 mb-1">Terms</p>
                        <p className="text-lg font-bold truncate">{p.projectRenewal?.paymentTerms || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-primary-foreground/20 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md bg-primary-foreground text-primary flex items-center justify-center font-bold text-sm">
                          {p.startDetails?.assignedPerson?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase opacity-70">Tech Lead</p>
                          <p className="text-xs font-bold">{p.startDetails?.assignedPerson || 'UNASSIGNED'}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="font-bold">
                        {p.priority}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Stakeholder Identity Card */}
                <Card>
                  <CardHeader className="py-4 border-b">
                    <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      Client Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-5">
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Company</p>
                      <p className="text-sm font-bold">{p.client?.companyName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Contact</p>
                      <p className="text-sm font-bold">{p.client?.clientName || 'N/A'}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md border">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs font-mono font-bold">{p.client?.contactNumber || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between text-xs p-3 bg-muted/20 rounded-md">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="font-medium">Quotation</span>
                        </div>
                        <span className="font-mono font-bold">#{p.quotation?.toString().slice(-6).toUpperCase() || 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Strategic Milestones */}
                <Card>
                  <CardHeader className="py-4 border-b">
                    <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-primary" />
                      Milestones
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Kickoff</p>
                        <p className="font-bold">{p.startDetails?.startDate ? new Date(p.startDetails.startDate).toLocaleDateString() : 'TBD'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-muted-foreground uppercase mb-1">Finish</p>
                        <p className="font-bold">{p.startDetails?.endDate ? new Date(p.startDetails.endDate).toLocaleDateString() : 'TBD'}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-md text-xs leading-relaxed">
                      <span className="font-bold text-yellow-700 block mb-1">Renewal Policy</span>
                      Subscription renewal is required every <span className="underline">{p.projectRenewal?.renewalTimeline || '12 months'}</span>.
                    </div>
                  </CardContent>
                </Card>

                {/* Critical Operations */}
                <Button
                  variant="destructive"
                  className="w-full h-11 font-bold uppercase text-xs tracking-wider"
                  onClick={() => setTerminateOpen(true)}
                >
                  <XCircle className="w-4 h-4 mr-2" /> Terminate Project
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Hold History Tab */}
          <TabsContent value="hold-history">
            <Card>
              <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                  <History className="w-4 h-4 text-primary" />
                  Hold History
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                {holdHistory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-md">
                    No hold history recorded.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reason</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {holdHistory.map((entry: any, idx: number) => (
                        <TableRow key={idx}>
                          <TableCell className="text-sm">{entry.holdReason}</TableCell>
                          <TableCell className="text-sm font-mono">{new Date(entry.holdStartDate).toLocaleDateString()}</TableCell>
                          <TableCell className="text-sm font-mono">
                            {entry.holdEndDate ? new Date(entry.holdEndDate).toLocaleDateString() : <Badge variant="outline">Active Hold</Badge>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* External Services Tab */}
          <TabsContent value="external-services">
            <Card>
              <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-tight">External Services</CardTitle>
                <Button size="sm" variant="outline" className="h-8" onClick={() => setAddServiceOpen(true)}>
                  <Plus className="w-4 h-4 mr-1.5" /> Add
                </Button>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                {p.externalServices?.length > 0 ? p.externalServices.map((srv: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-md border bg-muted/20">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{srv.serviceName}</span>
                        <Badge variant="secondary" className="text-xs">{srv.billingStatus}</Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarCheck className="w-3 h-3" /> {new Date(srv.inquiryDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{srv.paymentTerms}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{fmtCurrency(srv.amount)}</p>
                      <p className="text-xs text-muted-foreground uppercase">{new Date(srv.statusDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-6 text-muted-foreground text-sm border-2 border-dashed rounded-md">
                    No active services
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Remarks Tab */}
          <TabsContent value="remarks">
            <Card>
              <CardHeader className="py-4 border-b flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-tight flex items-center gap-2">
                  <MessageSquareText className="w-4 h-4 text-primary" />
                  Remarks Log
                </CardTitle>
                <div className="flex items-center gap-2">
                  {remarks.length > 5 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAllRemarks(!showAllRemarks)}
                    >
                      {showAllRemarks ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5 mr-1" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5 mr-1" />
                          See More ({remarks.length})
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="">
                {/* Remarks table */}
                {remarks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed rounded-md">
                    No remarks yet.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[180px]">Date & Time</TableHead>
                        <TableHead>Remark</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayedRemarks.map((remark, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="text-xs font-mono whitespace-nowrap">
                            {new Date(remark.createdAt).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm">{remark.text}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Modals (unchanged) ── */}
      {/* 1. Edit Details Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Project Details</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <FieldGroup label="Project Name *">
              <Input value={editForm.projectName} onChange={e => setEditForm({ ...editForm, projectName: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="Priority">
              <Select value={editForm.priority} onValueChange={v => setEditForm({ ...editForm, priority: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Normal">Normal</SelectItem><SelectItem value="High">High</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Pipeline Status">
              <Select value={editForm.pipelineStatus} onValueChange={v => setEditForm({ ...editForm, pipelineStatus: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Active">Active</SelectItem><SelectItem value="On Hold">On Hold</SelectItem><SelectItem value="Closed">Closed</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Assigned Person">
              <Input value={editForm.assignedPerson} onChange={e => setEditForm({ ...editForm, assignedPerson: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="Report Type">
              <Select value={editForm.reportType} onValueChange={v => setEditForm({ ...editForm, reportType: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Overview">Overview</SelectItem><SelectItem value="Detailed">Detailed</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Costing (₹)">
              <Input type="number" value={editForm.costing} onChange={e => setEditForm({ ...editForm, costing: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="Start Date">
              <Input type="date" value={editForm.startDate} onChange={e => setEditForm({ ...editForm, startDate: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="End Date">
              <Input type="date" value={editForm.endDate} onChange={e => setEditForm({ ...editForm, endDate: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="Renewal Timeline">
              <Select value={editForm.renewalTimeline} onValueChange={v => handleTimelineOrTermsChange('renewalTimeline', v)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1 year">1 Year</SelectItem>
                  <SelectItem value="2 year">2 Years</SelectItem>
                  <SelectItem value="3 year">3 Years</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Payment Terms">
              <Select value={editForm.paymentTerms} onValueChange={v => handleTimelineOrTermsChange('paymentTerms', v)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="One-Time">One-Time</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Quarterly">Quarterly</SelectItem>
                  <SelectItem value="Yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Advance Payment Taken (₹)">
              <Input
                type="number"
                min="0"
                value={editForm.advancePayment || ''}
                onChange={e => setEditForm({ ...editForm, advancePayment: Number(e.target.value) })}
                placeholder="e.g. 5000"
              />
            </FieldGroup>

            {editForm.costBreakdown?.length > 0 && (
              <div className="col-span-2 space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold uppercase text-slate-500">Cost Breakdown</Label>
                  <Badge variant="secondary" className="text-[10px]">
                    Total: ₹{editForm.costBreakdown.reduce((acc: number, curr: any) => acc + (Number(curr.amount) || 0), 0)}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-lg border max-h-[250px] overflow-y-auto">
                  {editForm.costBreakdown.map((item: any, index: number) => {
                    const divisor = editForm.paymentTerms === "Monthly" ? 12 : editForm.paymentTerms === "Quarterly" ? 4 : 1;
                    const installment = (Number(item.amount) || 0) / divisor;

                    return (
                      <div key={index} className="space-y-1.5 bg-white p-2 rounded border shadow-sm">
                        <Label className="text-[10px] font-bold uppercase text-slate-400">{item.label}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={item.amount || ''}
                          onChange={(e) => {
                            const newBreakdown = [...editForm.costBreakdown];
                            newBreakdown[index].amount = Number(e.target.value);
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
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" disabled={updateMutation.isPending} onClick={handleEditSubmit}>{updateMutation.isPending ? "Saving..." : "Save Changes"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. Terminate Modal */}
      <Dialog open={terminateOpen} onOpenChange={setTerminateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Terminate Project</DialogTitle></DialogHeader>
          <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm mb-2 border border-red-100 font-medium">
            Terminating Project: <strong>{p._id.slice(-6).toUpperCase()}</strong><br />
            <span className="text-xs font-normal">This action moves the project to Closed status.</span>
          </div>
          <div className="space-y-4 py-2">
            <FieldGroup label="Exit Type *">
              <Select value={termForm.exitType} onValueChange={v => setTermForm({ ...termForm, exitType: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Cancelled">Cancelled</SelectItem><SelectItem value="Terminate">Terminate</SelectItem><SelectItem value="Discontinue">Discontinue</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Current Stage *">
              <Input value={termForm.stage} onChange={e => setTermForm({ ...termForm, stage: e.target.value })} />
            </FieldGroup>
            <FieldGroup label="Reason for Termination *">
              <Textarea value={termForm.reason} onChange={e => setTermForm({ ...termForm, reason: e.target.value })} placeholder="Explain why this project is being terminated..." className="resize-none" />
            </FieldGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTerminateOpen(false)}>Cancel</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" disabled={!termForm.reason || updateMutation.isPending} onClick={handleTerminateSubmit}>{updateMutation.isPending ? "Terminating..." : "Terminate Project"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. Phase Update Modals (Dynamic) */}
      <Dialog open={!!activePhaseUpdate} onOpenChange={(v) => !v && setActivePhaseUpdate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update {activePhaseUpdate} Phase</DialogTitle>
            <p className="text-xs text-slate-500">Project: {p._id.slice(-6).toUpperCase()}</p>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {activePhaseUpdate === "UAT" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup label="UAT Status">
                    <Select value={uatForm.uatStatus} onValueChange={v => setUatForm({ ...uatForm, uatStatus: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Approved">Approved</SelectItem><SelectItem value="Rejected">Rejected</SelectItem></SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup label="UAT Date">
                    <Input type="date" value={uatForm.uatDate} onChange={e => setUatForm({ ...uatForm, uatDate: e.target.value })} />
                  </FieldGroup>
                </div>
                <FieldGroup label="UAT Feedback">
                  <Textarea value={uatForm.feedback} onChange={e => setUatForm({ ...uatForm, feedback: e.target.value })} placeholder="Enter feedback notes here..." className="resize-none" />
                </FieldGroup>
              </>
            )}
            {activePhaseUpdate === "Deployment" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup label="Deployment Status">
                    <Select value={depForm.deploymentStatus} onValueChange={v => setDepForm({ ...depForm, deploymentStatus: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Success">Success</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent>
                    </Select>
                  </FieldGroup>
                  <FieldGroup label="Deployment Date">
                    <Input type="date" value={depForm.deploymentDate} onChange={e => setDepForm({ ...depForm, deploymentDate: e.target.value })} />
                  </FieldGroup>
                </div>
                <FieldGroup label="Remarks">
                  <Textarea value={depForm.remarks} onChange={e => setDepForm({ ...depForm, remarks: e.target.value })} placeholder="Enter remarks..." className="resize-none" />
                </FieldGroup>
              </>
            )}
            {activePhaseUpdate === "Delivery" && (
              <div className="grid grid-cols-2 gap-4">
                <FieldGroup label="Delivery Status">
                  <Select value={delForm.deliveryStatus} onValueChange={v => setDelForm({ ...delForm, deliveryStatus: v })}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Delivered">Delivered</SelectItem><SelectItem value="Partial">Partial</SelectItem></SelectContent>
                  </Select>
                </FieldGroup>
                <FieldGroup label="Delivery Date">
                  <Input type="date" value={delForm.deliveryDate} onChange={e => setDelForm({ ...delForm, deliveryDate: e.target.value })} />
                </FieldGroup>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActivePhaseUpdate(null)}>Cancel</Button>
            {/* Revert buttons */}
            {activePhaseUpdate === "Deployment" && (
              <Button variant="secondary" onClick={() => setRevertConfirmTarget("UAT")} disabled={updateMutation.isPending}>
                Revert to UAT
              </Button>
            )}
            {activePhaseUpdate === "Delivery" && (
              <Button variant="secondary" onClick={() => setRevertConfirmTarget("Deployment")} disabled={updateMutation.isPending}>
                Revert to Deployment
              </Button>
            )}
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={updateMutation.isPending}
              onClick={handlePhaseSubmit}
            >
              {updateMutation.isPending ? "Saving..." : "Save Configuration"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 4. Add External Service Modal */}
      <Dialog open={addServiceOpen} onOpenChange={setAddServiceOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add External Service</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="col-span-2">
              <FieldGroup label="Service Name *"><Input value={srvForm.serviceName} onChange={e => setSrvForm({ ...srvForm, serviceName: e.target.value })} /></FieldGroup>
            </div>
            <FieldGroup label="Amount (₹) *"><Input type="number" value={srvForm.amount} onChange={e => setSrvForm({ ...srvForm, amount: Number(e.target.value) })} /></FieldGroup>
            <FieldGroup label="Billing Status">
              <Select value={srvForm.billingStatus} onValueChange={v => setSrvForm({ ...srvForm, billingStatus: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Working">Working</SelectItem><SelectItem value="Generated">Generated</SelectItem><SelectItem value="Given to Client">Given to Client</SelectItem><SelectItem value="Receiving">Receiving</SelectItem><SelectItem value="Under Process">Under Process</SelectItem><SelectItem value="Received">Received</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Inquiry Date"><Input type="date" value={srvForm.inquiryDate} onChange={e => setSrvForm({ ...srvForm, inquiryDate: e.target.value })} /></FieldGroup>
            <FieldGroup label="Delivery Date"><Input type="date" value={srvForm.deliveryDate} onChange={e => setSrvForm({ ...srvForm, deliveryDate: e.target.value })} /></FieldGroup>
            <FieldGroup label="Payment Terms">
              <Select value={srvForm.paymentTerms} onValueChange={v => setSrvForm({ ...srvForm, paymentTerms: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="One_Time">One Time</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem><SelectItem value="Quarterly">Quarterly</SelectItem><SelectItem value="Annually">Annually</SelectItem></SelectContent>
              </Select>
            </FieldGroup>
            <FieldGroup label="Payment Timeline"><Input value={srvForm.paymentTimeline} onChange={e => setSrvForm({ ...srvForm, paymentTimeline: e.target.value })} placeholder="e.g. Needs processing" /></FieldGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddServiceOpen(false)}>Cancel</Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" disabled={!srvForm.serviceName || updateMutation.isPending} onClick={handleServiceSubmit}>{updateMutation.isPending ? "Adding..." : "Add Service"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* NEW: Add Hold Entry Modal */}
      <Dialog open={addHoldOpen} onOpenChange={setAddHoldOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Hold Entry</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <FieldGroup label="Reason *">
              <Textarea
                value={holdForm.reason}
                onChange={e => setHoldForm({ ...holdForm, reason: e.target.value })}
                placeholder="e.g. Client delayed requirements"
                className="resize-none" />
            </FieldGroup>
            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Start Date *">
                <Input type="date" value={holdForm.startDate} onChange={e => setHoldForm({ ...holdForm, startDate: e.target.value })} />
              </FieldGroup>
              <FieldGroup label="End Date (optional)">
                <Input type="date" value={holdForm.endDate} onChange={e => setHoldForm({ ...holdForm, endDate: e.target.value })} />
              </FieldGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddHoldOpen(false)}>Cancel</Button>
            <Button
              className="bg-orange-600 hover:bg-orange-700 text-white"
              disabled={!holdForm.reason.trim() || updateMutation.isPending}
              onClick={handleAddHold}
            >
              {updateMutation.isPending ? "Adding..." : "Save Hold"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Revert Confirmation Modal */}
      <Dialog open={!!revertConfirmTarget} onOpenChange={(v) => !v && setRevertConfirmTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Phase Reversion</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              You are about to revert the project phase to <strong>{revertConfirmTarget === "UAT" ? "UAT Phase" : "Deployment Phase"}</strong>.
            </p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <FieldGroup label="Reason for Reversion *">
              <Textarea
                value={phaseChangeReason}
                onChange={e => setPhaseChangeReason(e.target.value)}
                placeholder="Explain why you are reverting this project phase..."
                className="min-h-[100px] resize-none"
              />
            </FieldGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevertConfirmTarget(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={!phaseChangeReason.trim() || updateMutation.isPending}
              onClick={() => handlePhaseRevert(revertConfirmTarget!)}
            >
              {updateMutation.isPending ? "Reverting..." : "Confirm Revert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}