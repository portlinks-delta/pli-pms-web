"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn, generateTableId } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import Permissions from "./Permissions";
import {
  ChevronLeft,
  ChevronRight,
  EditIcon,
  Loader2,
  Trash2Icon,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type ROLES = {
  _id: string;
  roleName: string;
  roleDescription: string;
  isActive: boolean;
  permissions: string[];
};

const RoleTable = ({
  roles,
  totalPages,
  currentPage,
  setCurrentPage,
}: {
  roles: ROLES[];
  totalPages: number;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}) => {
  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<ROLES | null>(null);
  const [editForm, setEditForm] = useState<
    Pick<ROLES, "roleName" | "roleDescription" | "isActive">
  >({
    roleName: "",
    roleDescription: "",
    isActive: true,
  });
  const [editPermissions, setEditPermissions] = useState<ROLES["permissions"]>(
    [],
  );
  const [editErrors, setEditErrors] = useState<Partial<Record<string, string>>>(
    {},
  );

  // Delete dialog
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<ROLES | null>(null);

  const queryClient = useQueryClient();

  // ── Edit mutation ─────────────────────────────────────────────────────
  const { mutate: editRole, isPending: isEditing } = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ROLES> }) => {
      const res = await fetch(`/api/roles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update role");
      }
      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["roles"] });
      const previousRoles = queryClient.getQueryData(["roles"]);
      queryClient.setQueryData(["roles"], (old: ROLES[] = []) =>
        old.map((role) => (role._id === id ? { ...role, ...data } : role)),
      );
      return { previousRoles };
    },
    onSuccess: () => {
      toast.success("Role updated successfully");
      setEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (err, _variables, context) => {
      if (context?.previousRoles)
        queryClient.setQueryData(["roles"], context.previousRoles);
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    },
  });

  // ── Delete mutation ───────────────────────────────────────────────────
  const { mutate: deleteRole, isPending: isDeleting } = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/roles/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete role");
      }
      return res.json();
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["roles"] });
      const previousRoles = queryClient.getQueryData(["roles"]);
      queryClient.setQueryData(["roles"], (old: ROLES[] = []) =>
        old.filter((role) => role._id !== id),
      );
      return { previousRoles };
    },
    onSuccess: () => {
      toast.success("Role deleted successfully");
      setDeleteOpen(false);
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (err, _variables, context) => {
      if (context?.previousRoles)
        queryClient.setQueryData(["roles"], context.previousRoles);
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    },
  });

  // ── Handlers ──────────────────────────────────────────────────────────
  const openEditDialog = (role: ROLES) => {
    setSelectedRole(role);
    setEditForm({
      roleName: role.roleName,
      roleDescription: role.roleDescription,
      isActive: role.isActive,
    });
    setEditPermissions(role.permissions || []);
    setEditErrors({});
    setEditOpen(true);
  };

  const handleEditSave = () => {
    if (!editForm.roleName.trim()) {
      setEditErrors({ roleName: "Role name is required." });
      return;
    }
    if (!selectedRole) return;
    editRole({
      id: selectedRole._id,
      data: { ...editForm, permissions: editPermissions },
    });
  };

  const handleDeleteConfirm = () => {
    if (!roleToDelete) return;
    deleteRole(roleToDelete._id);
  };

  return (
    <div className="px-5 md:px-10 space-y-4">
      {/* ── TABLE ── */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="font-semibold text-foreground w-28">
                ID
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                Role Name
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                Description
              </TableHead>
              <TableHead className="font-semibold text-foreground w-28">
                Status
              </TableHead>
              <TableHead className="font-semibold text-foreground w-36">
                Permissions
              </TableHead>
              <TableHead className="font-semibold text-foreground w-44">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {roles?.map((role, idx) => (
              <TableRow
                key={role._id}
                className="hover:bg-muted/40 transition-colors"
              >
                <TableCell className="font-mono text-xs font-semibold text-blue-600">
                  {generateTableId("role", idx)}
                </TableCell>
                <TableCell className="font-semibold">{role.roleName}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {role.roleDescription}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={role.isActive ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {role.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs font-normal">
                    {role.permissions?.length || 0} Permissions
                  </Badge>
                </TableCell>
                <TableCell className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(role)}
                  >
                    <EditIcon className="size-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setRoleToDelete(role);
                      setDeleteOpen(true);
                    }}
                  >
                    <Trash2Icon className="size-4" />
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {roles?.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-12 text-muted-foreground"
                >
                  No roles found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── PAGINATION ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {[...Array(totalPages)].map((_, i) => (
            <Button
              key={i}
              variant={currentPage === i + 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentPage(i + 1)}
              className="h-8 w-8 p-0 text-xs"
            >
              {i + 1}
            </Button>
          ))}

          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* ── EDIT ROLE DIALOG (role fields + permissions) ── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[60vw] w-full h-[85vh] flex flex-col p-0 gap-0">
          {/* Header */}
          <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
                <EditIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold">
                  Edit Role
                </DialogTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Update role details and permissions.
                </p>
              </div>
            </div>
          </DialogHeader>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* ── Role fields ── */}
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Role Details
              </p>

              {/* Role Name */}
              <div className="space-y-1.5">
                <Label htmlFor="editRoleName" className="text-sm font-medium">
                  Role Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="editRoleName"
                  placeholder="e.g. Fleet Manager"
                  value={editForm.roleName}
                  onChange={(e) => {
                    setEditForm((f) => ({ ...f, roleName: e.target.value }));
                    if (editErrors.roleName)
                      setEditErrors((err) => ({ ...err, roleName: undefined }));
                  }}
                  className={cn(
                    editErrors.roleName &&
                    "border-destructive focus-visible:ring-destructive",
                  )}
                />
                {editErrors.roleName && (
                  <p className="text-xs text-destructive">
                    {editErrors.roleName}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="editRoleDescription"
                  className="text-sm font-medium"
                >
                  Description{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Textarea
                  id="editRoleDescription"
                  placeholder="Briefly describe what this role can do…"
                  rows={2}
                  value={editForm.roleDescription}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      roleDescription: e.target.value,
                    }))
                  }
                  className="resize-none"
                />
              </div>

              {/* Active toggle */}
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                <div className="flex-1">
                  <Label htmlFor="editIsActive" className="text-sm font-medium">
                    Active Status
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {editForm.isActive
                      ? "Role is currently active"
                      : "Role is inactive"}
                  </p>
                </div>
                <Switch
                  id="editIsActive"
                  checked={editForm.isActive}
                  onCheckedChange={(v) =>
                    setEditForm((f) => ({ ...f, isActive: v }))
                  }
                />
              </div>
            </div>

            {/* ── Permissions ── */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Permissions
                </p>
                {editPermissions.length > 0 && (
                  <span className="ml-auto text-xs text-primary font-medium">
                    {editPermissions.length} selected
                  </span>
                )}
              </div>
              <Permissions
                value={editPermissions}
                onChange={(updated) => setEditPermissions(updated)}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t bg-muted/20 flex items-center justify-between shrink-0">
            <p className="text-xs text-muted-foreground">
              {editPermissions.length === 0
                ? "No permissions selected"
                : `${editPermissions.length} permission${editPermissions.length !== 1 ? "s" : ""} assigned`}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditOpen(false)}
                disabled={isEditing}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isEditing}
                className="px-5 gap-1.5"
                onClick={handleEditSave}
              >
                {isEditing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isEditing ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── DELETE CONFIRMATION DIALOG ── */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-[400px] w-full p-0 gap-0">
          <DialogHeader className="px-6 pt-6 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-destructive/10">
                <Trash2Icon className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold">
                  Delete Role
                </DialogTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  This action cannot be undone.
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 pb-6">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {roleToDelete?.roleName}
              </span>
              ? All associated permissions will be permanently removed.
            </p>
          </div>

          <div className="px-6 py-4 border-t bg-muted/20 flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="px-5 gap-1.5"
              disabled={isDeleting}
              onClick={handleDeleteConfirm}
            >
              {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isDeleting ? "Deleting…" : "Delete Role"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RoleTable;
