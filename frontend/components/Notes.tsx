"use client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useSession } from "@/providers/SessionProvider";
import { toast } from "sonner";
import { useState } from "react";
import { generateSignature } from "@/lib/signature";

export const Notes = ({ newsId }: { newsId: string }) => {
  const { session } = useSession();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleSaveNote = async () => {
    if (!note.trim()) {
      toast.error("Please write a note first.");
      return;
    }

    if (!session?.userId) {
      toast.error("You must be logged in to save notes.");
      return;
    }

    setLoading(true);
    try {
      const payload = { note, newsId, userId: session.userId };
      const signature = generateSignature(payload);

      const res = await fetch("/api/notes", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({
          userId: session.userId,
          note: note.trim(),
          news: newsId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to save note");
        return;
      }

      toast.success("Note saved for this news.");
      setNote(""); // Clear the textarea
      setOpen(false); // Close the popover
    } catch (error) {
      toast.error("Failed to save note.");
      console.error("Error saving note:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant={"outline"}>&#9733; Add Note</Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80">
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Add a note for this article</h4>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your notes here..."
              rows={4}
              disabled={loading}
            />
            <Button
              disabled={loading || !note.trim()}
              onClick={handleSaveNote}
              className="w-full"
            >
              {loading ? "Saving..." : "Save Note"}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </section>
  );
};
