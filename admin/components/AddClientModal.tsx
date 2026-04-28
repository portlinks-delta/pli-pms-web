"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  Loader2
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import { toast } from "sonner";
import { useLocations } from "@/hooks/useLocation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editData?: any;
}

const EMPTY_FORM = {
  companyName: "",
  gstNo: "",
  clientName: "",
  contactNumber: "",
  email: "",
  location: "",
  notes: "",
  isActive: true,
  clientNotes: "",
};

export default function AddClientModal({
  open,
  onClose,
  onSuccess,
  editData,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const { data: locations, isLoading: locationsLoading } = useLocations();
  const [locationOpen, setLocationOpen] = useState(false);

  // Prefill for edit
  useEffect(() => {
    if (editData && open) {
      setForm({
        companyName: editData.companyName || "",
        gstNo: editData.gstNo || "",
        clientName: editData.clientName || "",
        contactNumber: editData.contactNumber || "",
        email: editData.email || "",
        location: editData.location || "",
        notes: editData.notes || "",
        isActive: editData.isActive ?? true,
        clientNotes: editData.clientNotes || "",
      });
    } else if (open) {
      setForm(EMPTY_FORM);
    }
  }, [editData, open]);

  const setField = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        editData ? `/api/client/${editData._id}` : `/api/client`,
        {
          method: editData ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      if (!res.ok) throw new Error("Failed");

      toast.success(editData ? "Updated Successfully" : "Saved Successfully");

      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="!max-w-4xl w-[95vw] p-0 overflow-hidden">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <DialogHeader className="px-6 py-4 border-b bg-slate-50">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Building2 className="w-5 h-5 text-blue-600" />
              {editData ? "Edit Client" : "Add New Client"}
            </DialogTitle>
          </DialogHeader>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Row 1 */}
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col items-start gap-3">
                <Label>Company Name *</Label>
                <Input
                  placeholder="e.g. Acme Corp"
                  value={form.companyName}
                  onChange={(e) =>
                    setField("companyName", e.target.value)
                  }
                  required
                />
              </div>

              <div className="flex flex-col items-start gap-3">
                <Label>Company Tax No. (GST/PAN)</Label>
                <Input
                  placeholder="e.g. GSTIN1234..."
                  value={form.gstNo}
                  onChange={(e) =>
                    setField("gstNo", e.target.value)
                  }
                />
              </div>

              <div className="flex flex-col items-start gap-3">
                <Label>Contact Person Name</Label>
                <Input
                  placeholder="e.g. Jane Doe"
                  value={form.clientName}
                  onChange={(e) =>
                    setField("clientName", e.target.value)
                  }
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col items-start gap-3">
                <Label>Contact Phone Number</Label>
                <Input
                  placeholder="+91 98765 43210"
                  value={form.contactNumber}
                  onChange={(e) =>
                    setField("contactNumber", e.target.value)
                  }
                />
              </div>

              <div className="flex flex-col items-start gap-3">
                <Label>Email Address</Label>
                <Input
                  placeholder="e.g. contact@acme.com"
                  value={form.email}
                  onChange={(e) =>
                    setField("email", e.target.value)
                  }
                />
              </div>

              <div className="flex flex-col items-start gap-3">
                <Label>Location / City</Label>
                <Popover open={locationOpen} onOpenChange={setLocationOpen}>
                  <PopoverTrigger asChild>
                    <div className="relative w-full">
                      <Input
                        placeholder="Type or select location..."
                        value={form.location}
                        onChange={(e) => setField("location", e.target.value)}
                        className="pr-10"
                      />
                      <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 shrink-0 opacity-50" />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search location..." />
                      <CommandList>
                        <CommandEmpty>No location found. Typing custom...</CommandEmpty>
                        <CommandGroup>
                          {Array.isArray(locations) && locations.map((loc: any) => (
                            <CommandItem
                              key={loc._id}
                              value={loc.locationName}
                              onSelect={(currentValue) => {
                                setField("location", currentValue);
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
              </div>
            </div>

            {/* Notes */}
               <div className="flex flex-col items-start gap-3">
              <Label>Client Notes</Label>
              <Textarea
                placeholder="Additional client details..."
                className="h-24"
                value={form.clientNotes}
                onChange={(e) =>
                  setField("clientNotes", e.target.value)
                }
              />
            </div>

            {/* Active Checkbox */}
            <div className="flex items-center gap-2">
              <Checkbox
                checked={form.isActive}
                onCheckedChange={(v) =>
                  setField("isActive", !!v)
                }
              />
              <Label>Active Status</Label>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="px-6 py-4 border-t bg-slate-50">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editData ? "Update Client" : "Save Client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}