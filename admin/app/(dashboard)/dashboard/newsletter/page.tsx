"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Editor } from "primereact/editor";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import DraftNewsLetters from "@/components/DraftNewsLetters";
import { generateSignature } from "@/lib/signature";

const Newsletter = () => {
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      const payload = { subject, content: html, status: "draft" };
      const signature = generateSignature(payload);

      const res = await fetch("/api/newsletter/draft", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ subject, content: html, status: "draft",  }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save draft");
        return;
      }
      toast.success("Draft saved successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save draft");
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
        body: JSON.stringify({
          subject,
          content: html,
          status,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to send test email");
        return;
      }

      toast.success("Test email sent to portlinksindia.delta@gmail.com");
    } catch (error: any) {
      toast.error(error.message || "Failed to send test email");
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <section className="container py-8 px-10 overflow-hidden">
      <Tabs defaultValue="create-newsletter">
        <TabsList className="flex flex-wrap justify-center gap-2 mb-10">
          <TabsTrigger className="cursor-pointer" value="create-newsletter">
            Create NewsLetter
          </TabsTrigger>
          <TabsTrigger className="cursor-pointer" value="drafts">
            Drafts
          </TabsTrigger>
          <TabsTrigger className="cursor-pointer" value="newsletters">
            Newsletters
          </TabsTrigger>
        </TabsList>
        <TabsContent value="create-newsletter">
          <div>
            <h1 className="text-lg md:text-2xl font-semibold mb-8">
              Send Newsletter to your subscribers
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

              <Button variant="default" disabled>
                Send Newsletter
              </Button>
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
        </TabsContent>
        <TabsContent value="drafts" className="w-full">
          <DraftNewsLetters />
        </TabsContent>
        <TabsContent value="newsletters">
          <h1 className="text-2xl font-semibold mb-8">Newsletters</h1>
        </TabsContent>
      </Tabs>
    </section>
  );
};

export default Newsletter;
