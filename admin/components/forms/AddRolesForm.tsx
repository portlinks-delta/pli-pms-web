"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query"; // ✅ Import these
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import Permissions from "../Permissions";

type RoleFormData = {
  roleName: string;
  roleDescription: string;
  permissions: string[];
  isActive: boolean;
};

const defaultForm: RoleFormData = {
  roleName: "",
  roleDescription: "",
  permissions: [],
  isActive: true,
};

const AddRolesForm = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<RoleFormData>(defaultForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof RoleFormData, string>>
  >({});

  const queryClient = useQueryClient(); // ✅ Initialize Query Client

  // ✅ Define the Mutation
  const mutation = useMutation({
    mutationFn: async (newRole: RoleFormData) => {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRole),
      });
      if (!res.ok) throw new Error("Failed to create role");
      return res.json();
    },
    onSuccess: () => {
      // 🔥 This triggers the table to refresh
      queryClient.invalidateQueries({ queryKey: ["roles"] });

      // Reset local UI state
      setOpen(false);
      setForm(defaultForm);
      setErrors({});
    },
    onError: (err) => {
      console.error("Mutation Error:", err);
      // Optional: Add a toast notification here
    },
  });

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!form.roleName.trim()) newErrors.roleName = "Role name is required.";
    if (form.permissions.length === 0)
      newErrors.permissions = "Select at least one permission.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    mutation.mutate(form); // ✅ Call the mutation
  };

  const handleCancel = () => {
    setOpen(false);
    setForm(defaultForm);
    setErrors({});
  };

  // ✅ Use mutation.isPending instead of local loading state
  const isPending = mutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-1 justify-center"
        >
          <Plus className="w-4 h-4" />
          Add Role
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[50vw] w-full h-[70vh] flex flex-col p-0 gap-0">
        {/* Header - Unchanged */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Create New Role
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Define a role and assign granular permissions.
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable body - Form fields remain the same */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="roleName" className="text-sm font-medium">
                Role Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="roleName"
                placeholder="e.g. Fleet Manager"
                value={form.roleName}
                onChange={(e) => {
                  setForm((f) => ({ ...f, roleName: e.target.value }));
                  if (errors.roleName)
                    setErrors((err) => ({ ...err, roleName: undefined }));
                }}
                className={cn(
                  errors.roleName &&
                    "border-destructive focus-visible:ring-destructive",
                )}
              />
              {errors.roleName && (
                <p className="text-xs text-destructive">{errors.roleName}</p>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
              <div className="flex-1">
                <Label htmlFor="isActive" className="text-sm font-medium">
                  Active Status
                </Label>
                <p className="text-xs text-muted-foreground">
                  {form.isActive
                    ? "Role is currently active"
                    : "Role is inactive"}
                </p>
              </div>
              <Switch
                id="isActive"
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="roleDescription" className="text-sm font-medium">
              Description{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="roleDescription"
              placeholder="Briefly describe what this role can do…"
              rows={2}
              value={form.roleDescription}
              onChange={(e) =>
                setForm((f) => ({ ...f, roleDescription: e.target.value }))
              }
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Permissions <span className="text-destructive">*</span>
              </Label>
              {form.permissions.length > 0 && (
                <span className="text-xs text-primary font-medium">
                  {form.permissions.length} selected
                </span>
              )}
            </div>
            {errors.permissions && (
              <p className="text-xs text-destructive">{errors.permissions}</p>
            )}
            <Permissions
              value={form.permissions}
              onChange={(permissions: string[]) => {
                setForm((f) => ({ ...f, permissions }));
                if (errors.permissions && permissions.length > 0)
                  setErrors((err) => ({ ...err, permissions: undefined }));
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-muted/20 flex items-center justify-between shrink-0">
          <p className="text-xs text-muted-foreground">
            {form.permissions.length === 0
              ? "No permissions selected"
              : `${form.permissions.length} permission${form.permissions.length !== 1 ? "s" : ""} assigned`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={isPending}
              className="px-5 gap-1.5"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isPending ? "Creating…" : "Create Role"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddRolesForm;
