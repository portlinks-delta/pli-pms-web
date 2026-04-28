"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Editor } from "primereact/editor";
import { X } from "lucide-react";
import { CreateFormProps } from "@/types";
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
import { Switch } from "../ui/switch";
import { newsSchema } from "@/lib/validation/news.schema";
import { validateForm } from "@/lib/validation/validate";
import { generateSignature } from "@/lib/signature";

interface FieldErrors {
  title?: string[];
  slug?: string[];
  description?: string[];
  content?: string[];
  tags?: string[];
  author?: string[];
}

export default function CreateNewsForm({
  authors,
  availableTags,
}: CreateFormProps) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [editorText, setEditorText] = useState("");
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);
  const [isSponsored, setIsSponsored] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  const [scheduledDate, setScheduledDate] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const router = useRouter();
  const editorRef = useRef<any>(null);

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
                {
                  method: "POST",
                  credentials: "include",
                  body: fd,
                },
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { success, errors } = validateForm(newsSchema, {
      title,
      slug,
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
        slug: slug || title.replace(/\s+/g, "-").toLowerCase(),
        content: editorText,
        coverImage,
        tags: selectedTags,
        author: selectedAuthor,
      };
      const signature = generateSignature(payload);

      const res = await fetch("/api/news", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({
          title,
          slug: slug || title.replace(/\s+/g, "-").toLowerCase(),
          description: desc,
          content: editorText,
          coverImage,
          tags: selectedTags,
          author: selectedAuthor,
          isSponsored,
          isPremium,
          scheduledDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 404 && data.error === "Author not found") {
          toast.error("You need to create an author profile first");
          router.push("/register-author");
          return;
        }

        toast.error(data.error || "Failed to publish");
        return;
      }

      toast.success("News published ✅");
      router.push("/dashboard/news-master");
    } catch (err: any) {
      toast.error("Server error ❌", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (tagTitle: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagTitle)
        ? prev.filter((tagTitle) => tagTitle !== tagTitle)
        : [...prev, tagTitle],
    );
  };

  const removeTag = (tagId: string) => {
    setSelectedTags((prev) => prev.filter((id) => id !== tagId));
  };

  return (
    <section className="w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => {
              const value = e.target.value;
              setTitle(value);
              setSlug(generateSlug(value));
            }}
            placeholder="Enter article title"
          />
          {errors.title && (
            <p className="text-xs text-red-500">{errors.title[0]}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(generateSlug(e.target.value))}
            placeholder="auto-generated-from-title"
          />
          <p className="text-xs text-muted-foreground">
            URL: /news/{slug || "your-slug-here"}
          </p>
          {errors.slug && (
            <p className="text-xs text-red-500">{errors.slug[0]}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Description </Label>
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
                console.error(error);
                toast.error(error.message || "Image upload failed");
              }
            }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Select Scheduled Date/Time</Label>
          <Input
            type="datetime-local"
            className="w-full"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>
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
                          htmlFor={`tag-${tag._id}`}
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
              {selectedTags.map((tagId) => {
                const tag = availableTags.find((t) => t._id === tagId);
                if (!tag) return null;
                return (
                  <div
                    key={tagId}
                    className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-md border border-primary/20"
                  >
                    <span className="text-sm font-medium">{tag.title}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tagId)}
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
        <div className="my-10 flex items-center space-x-2">
          <Switch
            id="sponsored"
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

        <Select onValueChange={(value) => setSelectedAuthor(value)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select Author for this article" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Author of this article</SelectLabel>
              {authors.map((author) => (
                <SelectItem key={author._id} value={author._id}>
                  <div className="flex flex-col items-start">
                    <span className="">{author.name}</span>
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
          {loading ? "Publishing..." : "Publish Article"}
        </Button>
      </form>
    </section>
  );
}
