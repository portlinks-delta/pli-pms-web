"use client";

import { BsThreeDotsVertical } from "react-icons/bs";
import { Badge } from "./ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Button } from "./ui/button";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { VscSend } from "react-icons/vsc";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Newsletter {
  _id: string;
  subject: string;
  content: string;
  status: string;
  createdAt: string;
}

const DraftNewsLetters = () => {
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [selectedNewsletter, setSelectedNewsletter] =
    useState<Newsletter | null>(null);
  const queryClient = useQueryClient();

  const getDrafts = async () => {
    const res = await fetch("/api/newsletter/draft");
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to load drafts");
    }
    return data;
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["drafts"],
    queryFn: getDrafts,
  });

  const sendMutation = useMutation({
    mutationFn: async (newsletter: Newsletter) => {
      const res = await fetch("/api/newsletter/send-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: newsletter.subject,
          content: newsletter.content,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send newsletter");
      }
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message); // "Queued 2 subscribers in 1 batches"
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
      setSendDialogOpen(false);
      setSelectedNewsletter(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to send newsletter");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/newsletter/draft/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete draft");
      }
      return data;
    },
    onSuccess: () => {
      toast.success("Draft deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete draft");
    },
  });

  const handleSendClick = (newsletter: Newsletter) => {
    setSelectedNewsletter(newsletter);
    setSendDialogOpen(true);
  };

  const handleConfirmSend = async () => {
    if (selectedNewsletter) {
      sendMutation.mutate(selectedNewsletter);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this draft?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading drafts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-destructive text-center my-10">
        Error loading drafts: {(error as Error).message}
      </p>
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold mb-8">Drafts</h1>

      <div className="rounded-md w-full border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.newsLetter?.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No drafts found
                </TableCell>
              </TableRow>
            ) : (
              data?.newsLetter?.map((draft: Newsletter) => (
                <TableRow key={draft._id}>
                  <TableCell>
                    <Badge
                      className="bg-blue-400 border-blue-300 text-black"
                      variant="outline"
                    >
                      Draft
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{draft.subject}</TableCell>
                  <TableCell>{formatDate(draft.createdAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600 hover:text-green-600"
                        onClick={() => handleSendClick(draft)}
                        disabled={sendMutation.isPending}
                      >
                        <VscSend className="mr-2 h-4 w-4" />
                        Send
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="icon">
                            <BsThreeDotsVertical size={16} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Menu</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/dashboard/newsletter/${draft._id}/edit`}
                            >
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleDelete(draft._id)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Send Newsletter</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to send "{selectedNewsletter?.subject}" to
              all subscribers? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmSend}
              disabled={sendMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {sendMutation.isPending
                ? "Sending..."
                : "Send to All Subscribers"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default DraftNewsLetters;
