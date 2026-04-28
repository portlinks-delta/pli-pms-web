"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Editor } from "primereact/editor";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const EditNewsLetterForm = ({
  draft,
}: {
  draft: {
    _id: string;
    subject: string;
    content: string;
  };
}) => {
  const [subject, setSubject] = useState(draft.subject || "");
  const [html, setHtml] = useState(draft.content || "");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [sendingAll, setSendingAll] = useState(false);
  const router = useRouter();

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/newsletter/draft`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, content: html, _id: draft._id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update draft");
        return;
      }
      toast.success("Draft updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update draft");
    } finally {
      setLoading(false);
    }
  };

  const handleTestSend = async () => {
    if (!subject || !html) {
      toast.error("Subject and content are required");
      return;
    }

    setTestLoading(true);
    try {
      const res = await fetch("/api/newsletter/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, content: html }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to send test email");
        return;
      }

      toast.success("Test email sent successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to send test email");
    } finally {
      setTestLoading(false);
    }
  };

  const handleSendAll = async () => {
    setSendingAll(true);
    try {
      toast.info("Sending emails...");

      const res = await fetch("/api/newsletter/send-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, content: html, status: "sent" }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to send");
        return;
      }

      toast.success(
        `Newsletter sent! ${data.sentCount} successful, ${data.failedCount} failed`,
      );

      setSendDialogOpen(false);
      router.push("/dashboard/newsletter");
    } catch (error: any) {
      toast.error(error.message || "Failed to send");
    } finally {
      setSendingAll(false);
    }
  };

  return (
    <section className="max-w-7xl py-8 px-10 overflow-hidden">
      <div>
        <h1 className="text-lg md:text-2xl font-semibold mb-8">
          Edit Newsletter
        </h1>

        <div className="space-y-2 mb-6">
          <Label>Subject</Label>
          <Input
            placeholder="Newsletter subject"
            maxLength={120}
            className="w-full"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            {subject?.length || 0}/120
          </p>
        </div>

        <div className="space-y-2 mb-6">
          <Label>Content</Label>
          <Editor
            value={html}
            onTextChange={(e) => setHtml(e.htmlValue || "")}
            style={{ height: "320px" }}
            placeholder="Write your newsletter... Use {{name}} for personalization"
          />

          <Button
            variant="outline"
            onClick={() => setPreviewOpen(true)}
            disabled={!html}
          >
            Preview
          </Button>
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          <Button
            variant="outline"
            onClick={handleTestSend}
            disabled={!subject || !html || testLoading}
          >
            {testLoading ? "Sending..." : "Send Test Email"}
          </Button>

          <Button
            variant="outline"
            onClick={handleSaveDraft}
            disabled={!subject || !html || loading}
          >
            {loading ? "Saving..." : "Save Draft"}
          </Button>

          <Button
            variant="default"
            onClick={() => setSendDialogOpen(true)}
            disabled={!subject || !html || sendingAll}
          >
            Send to All Subscribers
          </Button>
        </div>

        {/* Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Email Preview</DialogTitle>
            </DialogHeader>

            <div className="border rounded p-4 space-y-4">
              <h2 className="text-lg font-semibold">{subject}</h2>
              <div
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          </DialogContent>
        </Dialog>

        {/* Send Confirmation Dialog */}
        <AlertDialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Send Newsletter</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to send "{subject}" to all subscribers?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={sendingAll}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleSendAll}
                disabled={sendingAll}
                className="bg-green-600 hover:bg-green-700"
              >
                {sendingAll ? "Sending..." : "Send to All Subscribers"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  );
};

export default EditNewsLetterForm;
