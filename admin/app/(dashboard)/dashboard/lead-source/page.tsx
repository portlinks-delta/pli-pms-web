"use client";

import { useState } from "react";
import {
  useLeadSources,
  useDeleteLeadSource,
  useUpdateLeadSource,
  useCreateLeadSource,
} from "@/hooks/useLeadSource";

import { Button } from "@/components/ui/button";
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

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export default function LeadSourceTable() {
  const { data, isLoading } = useLeadSources();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleteMutation = useDeleteLeadSource();
  const updateMutation = useUpdateLeadSource();
  const createMutation = useCreateLeadSource();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState({
    sourceName: "",
    description: "",
  });

  const [search, setSearch] = useState("");

  // OPEN ADD
  const handleOpenAdd = () => {
    setEditId(null);
    setForm({ sourceName: "", description: "" });
    setOpen(true);
  };

  // OPEN EDIT
  const handleEdit = (item: any) => {
    setEditId(item._id);
    setForm({
      sourceName: item.sourceName,
      description: item.description || "",
    });
    setOpen(true);
  };

  // SAVE
  const handleSave = () => {
    if (!form.sourceName) return;

    if (editId) {
      updateMutation.mutate(
        { id: editId, data: form },
        {
          onSuccess: () => setOpen(false),
        },
      );
    } else {
      createMutation.mutate(form, {
        onSuccess: () => setOpen(false),
      });
    }
  };

  if (isLoading) {
    return <p className="p-6">Loading lead sources...</p>;
  }

  const handleDelete = (id: string) => {
    setDeletingId(id); // Set the ID before mutating
    deleteMutation.mutate(id, {
      onSettled: () => setDeletingId(null), // Clear it when done (success or error)
    });
  };
  return (
    <div className="px-5 md:px-10 space-y-4">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-lg font-semibold">Lead Sources</h2>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sources..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button size="sm" onClick={handleOpenAdd}>
            + Add Source
          </Button>
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-28">ID</TableHead>
              <TableHead>Source Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-44">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {data?.data?.filter((item: any) => {
              if (!search) return true;
              const s = search.toLowerCase();
              return (
                item.sourceName?.toLowerCase().includes(s) ||
                item.description?.toLowerCase().includes(s)
              );
            }).map((item: any, idx: number) => (
              <TableRow
                key={item._id}
                className="hover:bg-muted/40 transition-colors"
              >
                <TableCell className="font-mono text-xs text-muted-foreground">
                  LS-{String(idx + 1).padStart(4, "0")}
                </TableCell>

                <TableCell className="font-semibold">
                  {item.sourceName}
                </TableCell>

                <TableCell className="text-muted-foreground text-sm">
                  {item.description || "-"}
                </TableCell>

                <TableCell>
                  <Badge>{item.isActive ? "Active" : "Inactive"}</Badge>
                </TableCell>

                <TableCell className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </Button>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(item._id)}
                    disabled={deletingId === item._id}
                  >
                    {deletingId === item._id ? "Deleting..." : "Delete"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {data?.data?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10">
                  No lead sources found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ✅ DIALOG (THIS WAS MISSING = YOUR BUG) */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editId ? "Edit Lead Source" : "Add Lead Source"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Source Name</Label>
              <Input
                value={form.sourceName}
                onChange={(e) =>
                  setForm({ ...form, sourceName: e.target.value })
                }
              />
            </div>

            <div>
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>

            <Button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editId
                  ? "Update"
                  : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
