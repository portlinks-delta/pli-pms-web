"use client";
import { generateSignature } from "@/lib/signature";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadLocalImage } from "@/lib/uploadLocalImage";
import { authorSchema } from "@/lib/validation/author.schema";
import { validateForm } from "@/lib/validation/validate";
import { useState } from "react";
import { toast } from "sonner";

interface FieldErrors {
  name?: string;
  about?: string;
  authorUsername?: string;
  image?: string;
}
const page = () => {
  const [loading, setLoading] = useState(false);
  const [author, setAuthorName] = useState("");
  const [authorUsername, setAuthorUsername] = useState("");
  const [about, setAuthorAbout] = useState("");
  const [authorImage, setAuthorImage] = useState<string | null>(null);
  const [error, setError] = useState<FieldErrors>();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { success, errors } = validateForm(authorSchema, {
        about,
        name: author,
        authorUsername,
      });

      if (!success) {
        setError(errors ?? {});
        return;
      }
      setLoading(true);

      const payload = {
        authorUsername,
        name: author,
        about,
        image: authorImage,
      };
      const signature = generateSignature(payload);

      const resp = await fetch(`/api/author`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({
          authorUsername,
          name: author,
          about,
          image: authorImage,
        }),
      });
      const data = await resp.json();

      if (resp.ok) {
        toast.success("Registered successfully");
        setAuthorUsername("");
        setAuthorName("");
        setAuthorAbout("");
        setAuthorImage(null);
      }
      if (!resp.ok) {
        toast.error(data.error);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl p-8">
      <h1>
        <span className="text-3xl font-semibold">Register Author</span>
      </h1>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Author User Name *</Label>
        <Input
          onChange={(e) => setAuthorUsername(e.target.value)}
          id="username"
          placeholder="Enter Author Username"
        />
        {error?.authorUsername && (
          <span className="text-sm text-red-500">
            {error.authorUsername[0]}
          </span>
        )}
      </div>{" "}
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Author Name *</Label>
        <Input
          onChange={(e) => setAuthorName(e.target.value)}
          id="name"
          placeholder="Enter Author Name"
        />
        {error?.name && (
          <span className="text-sm text-red-500">{error.name[0]}</span>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="about">About</Label>
        <Input
          onChange={(e) => setAuthorAbout(e.target.value)}
          id="about"
          placeholder="Enter about author"
        />
        {error?.about && (
          <span className="text-sm text-red-500">{error.about[0]}</span>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cover-image">Cover Image *</Label>
        <Input
          id="cover-image"
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            try {
              const url = await uploadLocalImage(file);
              setAuthorImage(url);
              toast.success("Cover image uploaded successfully");
            } catch {
              toast.error("Failed to upload image ");
            }
          }}
        />
        {authorImage && (
          <img
            src={authorImage}
            alt="Cover Image"
            className="w-20 h-20 rounded-full object-cover"
          />
        )}
      </div>
      <Button type="submit" disabled={loading} className="w-full" size="lg">
        {loading ? "Registering..." : "Register"}
      </Button>
    </form>
  );
};

export default page;
