"use client";

import { useState } from "react";
import {
  useLocations,
  useDeleteLocation,
  useUpdateLocation,
  useCreateLocation,
} from "@/hooks/useLocation";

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
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, Search } from "lucide-react";

export default function LocationMasterPage() {
  const { data: locations, isLoading } = useLocations();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleteMutation = useDeleteLocation();
  const updateMutation = useUpdateLocation();
  const createMutation = useCreateLocation();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState({
    locationName: "",
    isActive: true,
  });

  const [search, setSearch] = useState("");

  const filteredLocations = (Array.isArray(locations) ? locations : []).filter((item: any) => {
    if (!search) return true;
    return item.locationName?.toLowerCase().includes(search.toLowerCase());
  });

  const handleOpenAdd = () => {
    setEditId(null);
    setForm({ locationName: "", isActive: true });
    setOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditId(item._id);
    setForm({
      locationName: item.locationName,
      isActive: item.isActive,
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.locationName.trim()) {
      toast.error("Location name is required");
      return;
    }

    if (editId) {
      updateMutation.mutate(
        { id: editId, data: form },
        {
          onSuccess: () => {
            setOpen(false);
            toast.success("Location updated successfully");
          },
          onError: (error: any) => {
            toast.error(error.message);
          },
        }
      );
    } else {
      createMutation.mutate(form, {
        onSuccess: () => {
          setOpen(false);
          toast.success("Location created successfully");
        },
        onError: (error: any) => {
          toast.error(error.message);
        },
      });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this location?")) {
      setDeletingId(id);
      deleteMutation.mutate(id, {
        onSuccess: () => {
          toast.success("Location deleted successfully");
        },
        onError: (error: any) => {
          toast.error(error.message);
        },
        onSettled: () => setDeletingId(null),
      });
    }
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Location Master</h1>
          <p className="text-muted-foreground text-sm">
            Manage your business locations and branches.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search locations..."
              className="pl-9 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> Add Location
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="font-bold text-xs py-3 w-24">ID</TableHead>
              <TableHead className="font-bold text-xs py-3">Location Name</TableHead>
              <TableHead className="font-bold text-xs py-3 w-32">Status</TableHead>
              <TableHead className="font-bold text-xs py-3 text-right pr-6 w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    <span className="text-muted-foreground">Loading locations...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredLocations.length > 0 ? (
              filteredLocations.map((item: any, idx: number) => (
                <TableRow key={item._id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-[10px] text-muted-foreground">
                    LOC-{String(idx + 1).padStart(3, "0")}
                  </TableCell>
                  <TableCell className="font-medium">{item.locationName}</TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? "default" : "secondary"} className={item.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50" : ""}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleEdit(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                      >
                        {deletingId === item._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                  No locations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-7xl mx-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {editId ? "Edit Location" : "Add New Location"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="locationName">Location Name</Label>
              <Input
                id="locationName"
                placeholder="e.g. Gandhidham, Mumbai, Dubai"
                value={form.locationName}
                onChange={(e) => setForm({ ...form, locationName: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
              />
              <Label htmlFor="isActive" className="cursor-pointer">Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {editId ? "Update Location" : "Save Location"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
