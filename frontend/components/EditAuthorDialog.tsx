"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { API_URL } from "@/constants/url";

export default function EditAuthorDialog({ author }: any) {
  const [form, setForm] = useState(author);
  const router = useRouter();

  const submit = async () => {
    const res = await fetch(`/api/author/${author._id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) return toast.error(data.error);

    toast.success("Author updated");
    router.refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="pb-5">
          <DialogTitle>Edit author</DialogTitle>
        </DialogHeader>
        <Input
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          placeholder="Username"
        />
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Name"
        />
        <Input
          value={form.about}
          onChange={(e) => setForm({ ...form, about: e.target.value })}
          placeholder="About"
        />
        <Input
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="Image URL"
        />
        <Button onClick={submit}>Save</Button>
      </DialogContent>
    </Dialog>
  );
}
