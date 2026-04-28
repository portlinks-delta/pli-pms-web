"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Editor } from "primereact/editor";
import { X } from "lucide-react";
import { uploadLocalImage } from "@/lib/uploadLocalImage";
import { PlainNews } from "@/types";
import { generateSlug } from "@/lib/utils";
import { toolbarOptions } from "@/constants";
import { Switch } from "../ui/switch";

interface EditBlogFormProps {
  slug: string;
  allTags: { _id: string; title: string }[];
  allNews: PlainNews;
}

export default function EditNewsForm({ allTags, allNews }: EditBlogFormProps) {
  const router = useRouter();
  if (!allNews) return;
  useEffect(() => {
    if (allNews) {
      setTitle(allNews.title ?? "");
      setNewsSlug(allNews.slug ?? "");
      setDesc(allNews.description ?? "");
      setEditorText(allNews.content ?? "");
      setCoverImage(allNews.coverImage ?? "");
      setSelectedTags(allNews.tags ?? []);
      setIsSponsored(allNews.isSponsored ?? false);
      setIsPremium(allNews.isPremium ?? false);
    }
  }, []);
  const [title, setTitle] = useState("");
  const [newsSlug, setNewsSlug] = useState("");
  const [desc, setDesc] = useState("");
  const [editorText, setEditorText] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSponsored, setIsSponsored] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag],
    );

  const removeTag = (tag: string) => {
    setSelectedTags((prev) => prev.filter((x) => x !== tag));
  };

  const modules = {
    toolbar: {
      container: toolbarOptions,
      handlers: {
        image: async function () {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = "image/*";
          input.click();

          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            try {
              const fd = new FormData();
              fd.append("image", file);

              const res = await fetch("/api/upload", {
                method: "POST",
                credentials: "include",
                body: fd,
              });
              const data = await res.json();
              if (!res.ok) return toast.error("Image upload failed");

              const quill = (this as any).quill;
              const range = quill.getSelection() ?? {
                index: quill.getLength(),
              };
              quill.insertEmbed(range.index, "image", data.url);
              toast.success("Image uploaded");
            } catch {
              toast.error("Server error");
            }
          };
        },
      },
    },
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTags.length === 0)
      return toast.error("Please select at least one tag");

    try {
      setLoading(true);
      const res = await fetch(`/api/news/`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: allNews._id,
          title,
          newsSlug,
          content: editorText,
          coverImage,
          tags: selectedTags,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json"))
        throw new Error("Invalid response");

      const result = await res.json();
      if (!res.ok) return toast.error(result.error || "Failed to update");

      toast.success("Article updated successfully!");
      router.push("/dashboard/news-master");
      router.refresh();
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Server error occurred while updating");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full">
      <form onSubmit={handleUpdate} className="space-y-6">
        <div className="flex flex-col gap-2">
          <Label>Title *</Label>
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setNewsSlug(generateSlug(e.target.value));
            }}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Slug *</Label>
          <Input
            value={newsSlug}
            onChange={(e) => setNewsSlug(generateSlug(e.target.value))}
          />
          <p className="text-xs text-muted-foreground">URL: /news/{newsSlug}</p>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Description *</Label>
          <Textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Cover Image</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const url = await uploadLocalImage(file);
                setCoverImage(url);
                toast.success("Cover updated");
              } catch {
                toast.error("Upload failed");
              }
            }}
          />
          {coverImage && (
            <div className="mt-2 border rounded-lg overflow-hidden h-48">
              <img
                src={coverImage}
                className="w-full h-full object-cover"
                alt="Cover"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label>Tags *</Label>
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              onClick={() => setShowTagDropdown((s) => !s)}
            >
              {selectedTags.length
                ? `${selectedTags.length} tag(s) selected`
                : "Select tags"}
              <span>▼</span>
            </Button>

            {showTagDropdown && (
              <div className="absolute bg-background border rounded-lg mt-2 shadow-md w-full max-h-60 overflow-y-auto z-20 p-2">
                {allTags.map((tag) => (
                  <div
                    key={tag._id}
                    className="flex items-center gap-2 p-1 hover:bg-muted rounded"
                  >
                    <Checkbox
                      checked={selectedTags.includes(tag.title)}
                      onCheckedChange={() => toggleTag(tag.title)}
                    />
                    <span>{tag.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedTags.map((t) => (
                <div
                  key={t}
                  className="flex items-center gap-2 px-3 py-1.5 rounded bg-primary/10 border border-primary/20 text-primary"
                >
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() => removeTag(t)}
                    className="hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="my-10 flex items-center space-x-2">
          <Switch
            id="sponsored"
            checked={isSponsored}
            onCheckedChange={(value) => setIsSponsored(value)}
          />
          <Label htmlFor="sponsored">Is Sponsored ?</Label>
        </div>

        <div className="my-10 flex items-center space-x-2">
          <Switch
            id="premium"
            onCheckedChange={(value) => setIsPremium(value)}
          />
          <Label htmlFor="premium">Is Premium ?</Label>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Content *</Label>
          <div className="border rounded-lg overflow-hidden">
            <Editor
              value={editorText}
              onTextChange={(e) =>
                setEditorText(e.htmlValue ? e.htmlValue : "")
              }
              modules={modules}
              style={{ height: "400px" }}
            />
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "Updating…" : "Save Changes"}
        </Button>
      </form>
    </section>
  );
}
