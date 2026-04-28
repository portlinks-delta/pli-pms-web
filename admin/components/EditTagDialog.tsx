import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { MdEdit } from "react-icons/md";

import { Input } from "./ui/input";

interface Tag {
  _id: string;
  title: string;
}
const EditTagDialog = ({
  tag,
  onSuccess,
}: {
  tag: Tag;
  onSuccess: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(tag.title);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/news/tags/${tag._id}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: value }),
    });

    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error);
      return;
    }

    toast.success("Tag updated");
    setOpen(false);
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setValue(tag.title);
          }}
        >
          <MdEdit />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="my-5">Edit Tag</DialogTitle>
          </DialogHeader>

          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />

          <DialogFooter className="mt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditTagDialog;
