"use client";

import { generateSignature } from "@/lib/signature";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const CreateAuthor = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    authorUsername: "",
    name: "",
    about: "",
    image: "",
  });

  /* ---------- Handle Input ---------- */

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  /* ---------- Submit ---------- */

  const handleSubmitAuthor = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        authorUsername: form.authorUsername.trim(),
        name: form.name.trim(),
        about: form.about.trim(),
        image: form.image.trim(),
      };

      const signature = generateSignature(payload);

      const res = await fetch("/api/author", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        return toast.error(data.error || "Error creating author");
      }

      toast.success("Author created successfully ✅");

      setForm({
        authorUsername: "",
        name: "",
        about: "",
        image: "",
      });

      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error("Server error ❌");
    }
  };

  /* ---------- UI ---------- */

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Create Author</Button>
      </DialogTrigger>

      <DialogContent className="">
        <form onSubmit={handleSubmitAuthor} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Create News Author</DialogTitle>
          </DialogHeader>

          {/* Username */}
          <div className="grid gap-2">
            <Label>Author Username *</Label>
            <Input
              name="authorUsername"
              placeholder="ex: john-doe"
              required
              value={form.authorUsername}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label>Author Name *</Label>
            <Input
              name="name"
              placeholder="Enter author name"
              required
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label>About Author</Label>
            <Textarea
              name="about"
              placeholder="Write short author bio..."
              value={form.about}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-2">
            <Label>Profile Image URL</Label>
            <Input
              name="image"
              placeholder="https://example.com/image.jpg"
              value={form.image}
              onChange={handleChange}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>

            <Button type="submit">Save Author</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAuthor;
