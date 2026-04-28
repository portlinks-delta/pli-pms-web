"use client";

import { useState } from "react";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import EditTagDialog from "./EditTagDialog";
import { MdDelete } from "react-icons/md";
import { tagsSchema } from "@/lib/validation/tags.schema";
import { validateForm } from "@/lib/validation/validate";
import { generateSignature } from "@/lib/signature";

interface Tag {
  _id: string;
  title: string;
}
interface FieldErrors {
  title?: string[];
}
const TagsTable = ({ tags }: { tags: Tag[] }) => {
  const [tagValue, setTagValue] = useState("");
  const [editValue, setEditValue] = useState("");
  const [editId, setEditId] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [error, setErrors] = useState<FieldErrors>({});
  const router = useRouter();

  //  CREATE TAG
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { success, errors } = validateForm(tagsSchema, {
        title: tagValue,
      });

      if (!success) {
        setErrors(errors ?? {});
        return;
      }

      const payload = { title: tagValue };
      const signature = generateSignature(payload);

      const res = await fetch("/api/news/tags", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ title: tagValue }),
      });

      const data = await res.json();
      if (!res.ok) return toast.error(data.error);
      toast.success("Tag created");
    } catch (error) {
      toast.error("Error creating tag!");
    } finally {
      setTagValue("");
      router.refresh();
    }
  };

  // EDIT TAG
  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch(`/api/news/tags/${editId}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editValue }),
    });

    const data = await res.json();
    if (!res.ok) return toast.error(data.error);

    toast.success("Tag updated");
    setEditDialogOpen(false);
    router.refresh();
  };

  //  DELETE TAG
  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/news/tags/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok) return toast.error(data.error);

    toast.success("Tag deleted");
    router.refresh();
  };

  return (
    <div className="px-10 py-5">
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-bold text-xl mb-10">Manage Tags</h1>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Create Tag</Button>
          </DialogTrigger>

          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader className="my-5">
                <DialogTitle>Create Tags</DialogTitle>
              </DialogHeader>

              <Input
                value={tagValue}
                onChange={(e) => setTagValue(e.target.value)}
                placeholder="Enter tag"
              />

              {error.title && <p className="text-red-500">{error.title[0]}</p>}

              <DialogFooter className="mt-4">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Create</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">#</TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="text-right w-40">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {tags.map((tag, index) => (
            <TableRow key={tag._id}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{tag.title}</TableCell>

              <TableCell className="text-right space-x-2">
                <EditTagDialog tag={tag} onSuccess={() => router.refresh()} />
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(tag._id)}
                >
                  <MdDelete />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {tags.length === 0 ? (
        <p className="text-center my-5 text-muted-foreground">No tags found!</p>
      ) : null}
    </div>
  );
};

export default TagsTable;
