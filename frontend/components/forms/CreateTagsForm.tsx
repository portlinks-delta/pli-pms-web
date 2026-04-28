"use client";

import { generateSignature } from "@/lib/signature";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const CreateTagsForm = () => {
  const [tagValue, setTagValue] = useState("");
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSubmitTags = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { title: tagValue.trim() };
      const signature = generateSignature(payload);

      const res = await fetch("/api/news/tags", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ title: tagValue.trim() }),
      });

      const data = await res.json();
      if (!res.ok) return toast.error(data.error || "Error creating tag!");

      toast.success("Tag created ✅");
      setTagValue("");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Server error ❌");
    }
  };

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <form onSubmit={handleSubmitTags}>
          <DialogTrigger asChild>
            <Button variant="outline">Create</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create News Tags</DialogTitle>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <Label htmlFor="name-1">Tag Name</Label>
              <Input
                id="tag-name-1"
                name="tag-name"
                placeholder="Enter tag name"
                required
                value={tagValue}
                onChange={(e) => setTagValue(e.target.value)}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </Dialog>
    </div>
  );
};

export default CreateTagsForm;
