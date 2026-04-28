-"use client";

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface HoldProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: any;
  onSuccess?: () => void;
}

export function HoldProjectModal({ open, onOpenChange, project, onSuccess }: HoldProjectModalProps) {
  const queryClient = useQueryClient();
  const [holdReason, setHoldReason] = useState("");
  const [holdStartDate, setHoldStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [holdEndDate, setHoldEndDate] = useState("");

  const isEditing = project?.pipelineStatus === "On Hold" && project?.holdHistory?.length > 0;
  const latestHold = isEditing ? project.holdHistory[project.holdHistory.length - 1] : null;

  useEffect(() => {
    if (open && project) {
      if (isEditing && latestHold) {
        setHoldReason(latestHold.holdReason || "");
        setHoldStartDate(latestHold.holdStartDate ? new Date(latestHold.holdStartDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]);
        setHoldEndDate(latestHold.holdEndDate ? new Date(latestHold.holdEndDate).toISOString().split("T")[0] : "");
      } else {
        setHoldReason("");
        setHoldStartDate(new Date().toISOString().split("T")[0]);
        setHoldEndDate("");
      }
    }
  }, [open, isEditing, latestHold, project]);

  const holdMutation = useMutation({
    mutationFn: async () => {
      const payload = isEditing ? {
        updateHold: {
          index: project.holdHistory.length - 1,
          holdData: {
            holdReason,
            holdStartDate: new Date(holdStartDate),
            holdEndDate: holdEndDate ? new Date(holdEndDate) : undefined,
          }
        }
      } : {
        newHold: {
          holdReason,
          holdStartDate: new Date(holdStartDate),
          holdEndDate: holdEndDate ? new Date(holdEndDate) : undefined,
        }
      };

      const res = await fetch(`/api/project/${project._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save hold details");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["project", project._id] });
      toast.success(isEditing ? "Hold details updated" : "Project put on hold");
      onOpenChange(false);
      if (onSuccess) onSuccess();
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-orange-600 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            {isEditing ? "Edit On Hold Details" : "Put Project On Hold"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase text-slate-500 font-semibold">Reason for Hold *</Label>
            <Textarea
              placeholder="Explain why the project is being put on hold..."
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              className="resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-slate-500 font-semibold">Hold Start Date *</Label>
              <Input type="date" value={holdStartDate} onChange={(e) => setHoldStartDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-slate-500 font-semibold">Hold End Date (Est.)</Label>
              <Input type="date" value={holdEndDate} onChange={(e) => setHoldEndDate(e.target.value)} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            className="bg-orange-600 hover:bg-orange-700 text-white" 
            disabled={!holdReason || holdMutation.isPending} 
            onClick={() => holdMutation.mutate()}
          >
            {holdMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {isEditing ? "Update Hold" : "Confirm Hold"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
