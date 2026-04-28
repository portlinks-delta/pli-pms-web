"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Editor } from "primereact/editor";
import { X, Loader2 } from "lucide-react";
import { uploadLocalImage } from "@/lib/uploadLocalImage";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateSlug } from "@/lib/utils";
import { toolbarOptions } from "@/constants";
import { newsSchema } from "@/lib/validation/news.schema";
import { validateForm } from "@/lib/validation/validate";
import { generateSignature } from "@/lib/signature";
import { Switch } from "@/components/ui/switch";
import { PlainNews } from "@/types";

interface FieldErrors {
  title?: string[];
  slug?: string[];
  description?: string[];
  content?: string[];
  tags?: string[];
  author?: string[];
}

interface Author {
  _id: string;
  name: string;
}

interface EditNewsFormProps {
  slug: string;
  authors: Author[];
  availableTags: { _id: string; title: string }[];
  allNews: PlainNews;
}

export default function EditNewsForm({
  slug,
  authors,
  availableTags,
  allNews,
}: EditNewsFormProps) {
  // ── State — seeded directly from allNews prop ─────────────────────────────
  const [title, setTitle] = useState(allNews?.title ?? "");
  const [desc, setDesc] = useState(allNews?.description ?? "");
  const [editorText, setEditorText] = useState(allNews?.content ?? "");
  const [slugValue, setSlugValue] = useState(allNews?.slug ?? "");
  const [coverImage, setCoverImage] = useState<string | null>(
    allNews?.coverImage ?? null,
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    Array.isArray(allNews?.tags)
      ? allNews.tags.map((t: any) => (typeof t === "string" ? t : t.title))
      : [],
  );
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(
    allNews?.author?._id ?? null,
  );
  const [isSponsored, setIsSponsored] = useState(allNews?.isSponsored ?? false);
  const [isPremium, setIsPremium] = useState(allNews?.isPremium ?? false);
  const [scheduledDate, setScheduledDate] = useState(
    allNews?.scheduledAt
      ? new Date(allNews.scheduledAt).toISOString().slice(0, 16)
      : "",
  );
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const router = useRouter();
  const editorRef = useRef<any>(null);

  // ── Image upload handler (reused in editor toolbar) ───────────────────────
  const modules = {
    toolbar: {
      container: toolbarOptions,
      handlers: {
        image: async function () {
          const input = document.createElement("input");
          input.setAttribute("type", "file");
          input.setAttribute("accept", "image/*");
          input.click();

          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            try {
              const fd = new FormData();
              fd.append("image", file);
              const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL!}/api/upload`,
                { method: "POST", credentials: "include", body: fd },
              );
              const data = await res.json();

              if (res.ok) {
                const quill = (this as any).quill;
                const range = quill.getSelection();
                const pos = range ? range.index : quill.getLength();
                quill.insertEmbed(pos, "image", data.url);
                toast.success("Image uploaded ✅");
              } else {
                toast.error("Upload failed ❌");
              }
            } catch {
              toast.error("Server error ❌");
            }
          };
        },
      },
    },
  };

  // ── Submit (PUT) ──────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { success, errors } = validateForm(newsSchema, {
      title,
      slug: slugValue,
      description: desc,
      content: editorText,
      tags: selectedTags,
      author: selectedAuthor,
    });

    if (!success) {
      setErrors(errors ?? {});
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title,
        description: desc,
        slug: slugValue || generateSlug(title),
        content: editorText,
        coverImage,
        tags: selectedTags,
        author: selectedAuthor,
        isSponsored,
        isPremium,
        scheduledDate,
      };

      const signature = generateSignature(payload);

      const res = await fetch(`/api/news/${slug}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update");
        return;
      }

      toast.success("Article updated ✅");
      router.push("/dashboard/news-master");
    } catch (err: any) {
      toast.error("Server error ❌", err);
    } finally {
      setLoading(false);
    }
  };

  // ── Tag helpers ───────────────────────────────────────────────────────────
  const toggleTag = (tagTitle: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagTitle)
        ? prev.filter((t) => t !== tagTitle)
        : [...prev, tagTitle],
    );
  };

  const removeTag = (tagTitle: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tagTitle));
  };

  // ── UI ────────────────────────────────────────────────────────────────────
  return (
    <section className="max-w-7xl p-5 w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => {
              const value = e.target.value;
              setTitle(value);
              setSlugValue(generateSlug(value));
            }}
            placeholder="Enter article title"
          />
          {errors.title && (
            <p className="text-xs text-red-500">{errors.title[0]}</p>
          )}
        </div>

        {/* Slug */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={slugValue}
            onChange={(e) => setSlugValue(generateSlug(e.target.value))}
            placeholder="auto-generated-from-title"
          />
          <p className="text-xs text-muted-foreground">
            URL: /news/{slugValue || "your-slug-here"}
          </p>
          {errors.slug && (
            <p className="text-xs text-red-500">{errors.slug[0]}</p>
          )}
        </div>

        {/* Description */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Brief description of the article"
            rows={3}
          />
          {errors.description && (
            <p className="text-xs text-red-500">{errors.description[0]}</p>
          )}
        </div>

        {/* Cover Image */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="cover-image">Cover Image</Label>
          <Input
            id="cover-image"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const url = await uploadLocalImage(file);
                setCoverImage(url);
                toast.success("Cover image uploaded");
              } catch (error: any) {
                toast.error(error.message || "Image upload failed");
              }
            }}
          />
          {coverImage && (
            <p className="text-xs text-muted-foreground truncate">
              Current: {coverImage}
            </p>
          )}
        </div>

        {/* Scheduled Date */}
        <div className="flex flex-col gap-2">
          <Label>Select Scheduled Date/Time</Label>
          <Input
            type="datetime-local"
            className="w-full"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>

        {/* Tags */}
        <div className="flex flex-col gap-2">
          <Label>Tags * (Select at least one)</Label>
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              onClick={() => setShowTagDropdown(!showTagDropdown)}
            >
              <span>
                {selectedTags.length > 0
                  ? `${selectedTags.length} tag(s) selected`
                  : "Select tags"}
              </span>
              <span className="ml-2">▼</span>
            </Button>

            {showTagDropdown && (
              <div className="absolute z-10 w-full mt-2 bg-background border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {availableTags.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm">
                    No tags available. Create tags first.
                  </div>
                ) : (
                  <div className="p-2 space-y-2">
                    {availableTags.map((tag) => (
                      <div
                        key={tag._id}
                        className="flex items-center space-x-2 py-1 px-1 hover:bg-muted rounded cursor-pointer"
                      >
                        <Checkbox
                          id={`tag-${tag.title}`}
                          checked={selectedTags.includes(tag.title)}
                          onCheckedChange={() => toggleTag(tag.title)}
                        />
                        <label
                          htmlFor={`tag-${tag.title}`}
                          className="flex-1 cursor-pointer"
                        >
                          {tag.title}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedTags.map((tagTitle) => {
                const tag = availableTags.find((t) => t.title === tagTitle);
                if (!tag) return null;
                return (
                  <div
                    key={tagTitle}
                    className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-md border border-primary/20"
                  >
                    <span className="text-sm font-medium">{tag.title}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tagTitle)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {errors.tags && (
          <p className="text-xs text-red-500">{errors.tags[0]}</p>
        )}

        {/* Sponsored */}
        <div className="my-10 flex items-center space-x-2">
          <Switch
            id="sponsored"
            checked={isSponsored}
            onCheckedChange={(value: boolean) => setIsSponsored(value)}
          />
          <Label htmlFor="sponsored">Is Sponsored ?</Label>
        </div>

        {/* Premium */}
        <div className="my-10 flex items-center space-x-2">
          <Switch
            id="premium"
            checked={isPremium}
            onCheckedChange={(value: boolean) => setIsPremium(value)}
          />
          <Label htmlFor="premium">Is Premium ?</Label>
        </div>

        {/* Editor */}
        <div className="flex flex-col gap-2">
          <Label>Content *</Label>
          <div className="border rounded-lg overflow-hidden">
            <Editor
              ref={editorRef}
              value={editorText}
              onTextChange={(e) => setEditorText(e.htmlValue || "")}
              modules={modules}
              style={{ height: "400px" }}
            />
            {errors.content && (
              <p className="text-xs text-red-500">{errors.content[0]}</p>
            )}
          </div>
        </div>

        {/* Author */}
        <Select
          value={selectedAuthor ?? ""}
          onValueChange={(value) => setSelectedAuthor(value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select Author for this article" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Author of this article</SelectLabel>
              {authors?.map((author) => (
                <SelectItem key={author._id} value={author._id}>
                  <div className="flex flex-col items-start">
                    <span>{author.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {errors.author && (
          <p className="text-xs text-red-500">{errors?.author[0]}</p>
        )}

        <Button type="submit" className="w-full" size="lg">
          {loading ? "Updating..." : "Update Article"}
        </Button>
      </form>
    </section>
  );
}
