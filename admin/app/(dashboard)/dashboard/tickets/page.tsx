"use client";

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
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Ticket, Plus, Loader2, Search,
  AlertCircle, CheckCircle, Clock, Trash2, Edit
} from "lucide-react";
import { toast } from "sonner";

const EMPTY_FORM = {
  title: "",
  description: "",
  projectId: "",
  clientReference: "",
  priority: "Medium",
  raisedBy: "",
  assignedTo: "",
  status: "Open",
  cancelReason: "",
};

export default function TicketsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [targetId, setTargetId] = useState<string | null>(null);

  const set = (patch: Partial<typeof EMPTY_FORM>) => setForm((f) => ({ ...f, ...patch }));

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ["tickets", { statusFilter }],
    queryFn: async () => {
      const q = new URLSearchParams();
      if (statusFilter !== "All") q.set("status", statusFilter);
      const res = await fetch(`/api/ticket?${q.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
  });

  const { data: clientsData } = useQuery({ queryKey: ["clients"], queryFn: async () => (await fetch("/api/client")).json() });
  const { data: projectsData } = useQuery({ queryKey: ["projects"], queryFn: async () => (await fetch("/api/project")).json() });

  // Mutations
  const createTicket = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to create ticket");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setAddOpen(false);
      setForm(EMPTY_FORM);
      toast.success("Ticket created successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateTicket = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/ticket/${targetId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          projectId: form.projectId,
          clientReference: form.clientReference,
          priority: form.priority,
          raisedBy: form.raisedBy,
          assignedTo: form.assignedTo,
          status: form.status,
          cancelReason: form.cancelReason,
        }),
      });
      if (!res.ok) throw new Error("Failed to update ticket");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setEditOpen(false);
      setTargetId(null);
      toast.success("Ticket updated successfully");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteTicket = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/ticket/${targetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete ticket");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      setDeleteOpen(false);
      setTargetId(null);
      toast.success("Ticket deleted securely");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const openEdit = (ticket: any) => {
    setTargetId(ticket._id);
    setForm({
      title: ticket.title || "",
      description: ticket.description || "",
      projectId: ticket.projectId?._id || ticket.projectId || "",
      clientReference: ticket.clientReference?._id || ticket.clientReference || "",
      priority: ticket.priority || "Medium",
      raisedBy: ticket.raisedBy || "",
      assignedTo: ticket.assignedTo || "",
      status: ticket.status || "Open",
      cancelReason: ticket.cancelReason || "",
    });
    setEditOpen(true);
  };

  const openDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTargetId(id);
    setDeleteOpen(true);
  };

  // Local filtering
  let displayedTickets = data?.tickets || [];
  if (search) {
    const s = search.toLowerCase();
    displayedTickets = displayedTickets.filter((t: any) =>
      t.ticketNumber?.toLowerCase().includes(s) ||
      t.title?.toLowerCase().includes(s) ||
      t.clientReference?.companyName?.toLowerCase().includes(s)
    );
  }

  const counts = data?.counts || { OPEN: 0, IN_PROGRESS: 0, CLOSED: 0 };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 py-6">

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-6">
          <h1 className="text-3xl font-bold flex items-center gap-3 tracking-tight">
            <span className="p-2 bg-primary/10 text-primary rounded-lg"><Ticket className="w-6 h-6" /></span>
            Tickets
          </h1>
          <div className="relative w-[320px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search ticket # or title..." className="pl-10 h-10 bg-background" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full w-[150px] h-10 bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="InProgress">In Progress</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={addOpen} onOpenChange={(v) => { setAddOpen(v); if (!v) setForm(EMPTY_FORM); }}>
            <DialogTrigger asChild>
              <Button className="gap-2 h-10">
                <Plus className="h-4 w-4" /> Add Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl overflow-y-auto max-h-[90vh]">
              <DialogHeader><DialogTitle>Create Support Ticket</DialogTitle></DialogHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">

                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Requirement Title *</Label>
                  <Input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="E.g., Bug in deployment..." />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Client *</Label>
                  <Select value={form.clientReference} onValueChange={(v) => set({ clientReference: v, projectId: '' })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select Client" /></SelectTrigger>
                    <SelectContent>
                      {clientsData?.clients?.map((c: any) => <SelectItem key={c._id} value={c._id}>{c.companyName || c.clientName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Project Code *</Label>
                  <Select value={form.projectId} onValueChange={(v) => set({ projectId: v })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Select Associated Project" /></SelectTrigger>
                    <SelectContent>
                      {projectsData?.allProjects?.filter((p: any) => !form.clientReference || (p.client?._id || p.client) === form.clientReference).map((p: any) => <SelectItem key={p._id} value={p._id}>{p.projectName} ({p._id.slice(-6).toUpperCase()})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Priority</Label>
                  <Select value={form.priority} onValueChange={(v) => set({ priority: v })}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Status</Label>
                  <Select value={form.status} onValueChange={(v) => set({ status: v })}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="InProgress">In Progress</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Raised By</Label>
                  <Input value={form.raisedBy} onChange={(e) => set({ raisedBy: e.target.value })} placeholder="Internal User..." />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Assigned Developer</Label>
                  <Input value={form.assignedTo} onChange={(e) => set({ assignedTo: e.target.value })} placeholder="Name..." />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs uppercase text-muted-foreground font-semibold">Ticket Details & Logs</Label>
                  <Textarea className="h-24 resize-none" value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="Describe the issue extensively..." />
                </div>

                {form.status === "Closed" && (
                  <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs uppercase font-semibold text-destructive">Closure / Cancel Reason</Label>
                    <Input value={form.cancelReason} onChange={(e) => set({ cancelReason: e.target.value })} placeholder="Why is this closed?" />
                  </div>
                )}

              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                <Button onClick={() => createTicket.mutate()} disabled={!form.title || !form.clientReference || !form.projectId || createTicket.isPending}>
                  {createTicket.isPending ? "Submitting..." : "Generate Ticket"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card text-card-foreground rounded-xl border p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1"><p className="text-2xl font-bold">{counts.OPEN}</p><p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Open Tickets</p></div>
          <div className="w-12 h-12 bg-muted text-muted-foreground rounded-full flex items-center justify-center"><AlertCircle className="w-6 h-6" /></div>
        </div>
        <div className="bg-card text-card-foreground rounded-xl border p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1"><p className="text-2xl font-bold">{counts.IN_PROGRESS}</p><p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">In Progress</p></div>
          <div className="w-12 h-12 bg-muted text-muted-foreground rounded-full flex items-center justify-center"><Clock className="w-6 h-6" /></div>
        </div>
        <div className="bg-card text-card-foreground rounded-xl border p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1"><p className="text-2xl font-bold">{counts.CLOSED}</p><p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Closed</p></div>
          <div className="w-12 h-12 bg-muted text-muted-foreground rounded-full flex items-center justify-center"><CheckCircle className="w-6 h-6" /></div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-background rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">TKT #</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">Issue Title</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">Company : Client</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">Project Assigned</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">Priority</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase">Status</TableHead>
              <TableHead className="font-bold text-xs py-3 text-muted-foreground uppercase text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin inline-block mr-2" /> Loading tickets...</TableCell></TableRow>
            ) : displayedTickets.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="h-32 text-center text-muted-foreground">No tickets found in registry.</TableCell></TableRow>
            ) : displayedTickets.map((t: any) => (
              <TableRow key={t._id} className="group hover:bg-muted/30">
                <TableCell className="font-semibold text-xs text-primary font-mono tracking-tight">{t.ticketNumber}</TableCell>
                <TableCell className="font-medium text-foreground">{t.title}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {t.clientReference?.companyName || "-"} <span className="text-muted-foreground/50 mx-1">:</span> {t.clientReference?.clientName || "-"}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm font-medium">{t.projectId?.projectName || "Unknown"}</TableCell>
                <TableCell>
                  <Badge variant={t.priority === "High" ? "destructive" : t.priority === "Medium" ? "default" : "secondary"}>
                    {t.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={t.status === "Closed" ? "outline" : "secondary"}>
                    {t.status === "InProgress" ? "In Progress" : t.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="icon" onClick={() => openEdit(t)} className="h-8 w-8 hover:bg-accent">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={(e) => openDelete(t._id, e)} className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl overflow-y-auto max-h-[90vh]">
          <DialogHeader><DialogTitle>Update Support Ticket</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">

            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Requirement Title *</Label>
              <Input value={form.title} onChange={(e) => set({ title: e.target.value })} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Client *</Label>
              <Select value={form.clientReference} onValueChange={(v) => set({ clientReference: v, projectId: '' })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {clientsData?.clients?.map((c: any) => <SelectItem key={c._id} value={c._id}>{c.companyName || c.clientName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Project Code *</Label>
              <Select value={form.projectId} onValueChange={(v) => set({ projectId: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {projectsData?.allProjects?.filter((p: any) => !form.clientReference || (p.client?._id || p.client) === form.clientReference).map((p: any) => <SelectItem key={p._id} value={p._id}>{p.projectName} ({p._id.slice(-6).toUpperCase()})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Priority</Label>
              <Select value={form.priority} onValueChange={(v) => set({ priority: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Status</Label>
              <Select value={form.status} onValueChange={(v) => set({ status: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="InProgress">In Progress</SelectItem>
                  <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Raised By</Label>
              <Input value={form.raisedBy} onChange={(e) => set({ raisedBy: e.target.value })} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Assigned Developer</Label>
              <Input value={form.assignedTo} onChange={(e) => set({ assignedTo: e.target.value })} />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs uppercase text-muted-foreground font-semibold">Ticket Details & Logs</Label>
              <Textarea className="h-24 resize-none" value={form.description} onChange={(e) => set({ description: e.target.value })} />
            </div>

            {form.status === "Closed" && (
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs uppercase font-semibold text-destructive">Closure / Cancel Reason *</Label>
                <Input value={form.cancelReason} onChange={(e) => set({ cancelReason: e.target.value })} placeholder="Why is this recorded as closed?" />
              </div>
            )}

          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => updateTicket.mutate()} disabled={!form.title || !form.clientReference || !form.projectId || updateTicket.isPending}>
              {updateTicket.isPending ? "Validating..." : "Save Edits"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> Delete Support Ticket
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-muted-foreground">
            Are you sure you want to completely erase this ticket record? This action cannot be reverted.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" className="gap-2" onClick={() => deleteTicket.mutate()} disabled={deleteTicket.isPending}>
              {deleteTicket.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}