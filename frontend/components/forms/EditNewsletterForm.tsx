"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Editor } from "primereact/editor";
import { useState } from "react";
import { toast } from "sonner";

const EditNewsLetterForm = ({
  draft,
}: {
  draft: {
    _id: string;
    subject: string;
    content: string;
  };
}) => {
  const [subject, setSubject] = useState(draft.subject);
  const [html, setHtml] = useState(draft.content);
  const [testEmail, setTestEmail] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);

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
      }
      toast.success("Draft updated successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to update draft");
    } finally {
      setLoading(false);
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
            {subject && subject.length}/120
          </p>
        </div>
        <div className="space-y-2 mb-6">
          <Label>Content</Label>
          <Editor
            value={html}
            onTextChange={(e) => setHtml(e.htmlValue || "")}
            style={{ height: "320px" }}
            placeholder="Write your newsletter..."
          />
        </div>
        <div className="flex gap-2 items-end mb-8">
          <div className="flex-1 space-y-2">
            <Label>Send test email</Label>
            <Input
              placeholder="test@example.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
            />
          </div>
          <Button variant="outline" disabled={!testEmail}>
            Send Test
          </Button>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleSaveDraft}
            variant="secondary"
            disabled={!subject || !html}
          >
            {loading ? "Saving..." : "Save Draft"}
          </Button>

          <Button
            variant="outline"
            // onClick={() => setPreviewOpen(true)}
            disabled={!html}
          >
            Preview
          </Button>

          <Button>Send Newsletter</Button>
        </div>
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
      </div>
    </section>
  );
};

export default EditNewsLetterForm;
