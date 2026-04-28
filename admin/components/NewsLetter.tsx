"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Badge } from "./ui/badge";
import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useQuery } from "@tanstack/react-query";
import { generateSignature } from "@/lib/signature";

export default function SubscribeNewsletter() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interests: "",
  });

  const [tags, setTags] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [authorInterst, setAuthorInterst] = useState<string | null>(null);

  const {
    data: authors = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["authors"],
    queryFn: async () => {
      const res = await fetch(`/api/author`);
      const data = await res.json();
      return data;
    },
  });


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email) {
      toast.error("Name and Email are required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      toast.error("Please enter a valid email");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form, interests: tags, authorInterst };
      const signature = generateSignature(payload);

      const res = await fetch("/api/subscribe", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({
          ...form,
          interests: tags,
          authorInterst: authorInterst || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) return toast.error(data.error || "Subscription failed");

      toast.success("Subscribed successfully 🎉");
      setForm({ name: "", email: "", phone: "", interests: "" });
      setTags([]);
      setInput("");
    } catch (error) {
      console.error(error);
      toast.error("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const addTag = (value: string) => {
    const newTag = value.trim();

    if (!newTag || tags.includes(newTag)) return;

    setTags((prev) => [...prev, newTag]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
      setInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  return (
    <section className="my-20 px-5 max-w-5xl mx-auto rounded border py-16">
      <h6 className="text-center text-lg my-2 text-primary">Newsletter</h6>
      <h2 className="text-2xl font-semibold max-w-md mx-auto mb-6 text-center">
        Subscribe to our newsletter & get the latest news
      </h2>

      <div className="flex justify-center">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="lg">Subscribe</Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle className="mb-4">
                Subscribe to Newsletter
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubscribe} className="space-y-4">
              <div>
                <Label>Name</Label>
                <Input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Phone</Label>
                <Input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="mt-2"
                />
              </div>

              <div className="space-y-2">
                <Label>Your Interests</Label>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {tag}
                        <button type="button" onClick={() => removeTag(tag)}>
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <Input
                  placeholder="Add tags..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>

              <Label>Subscribe to an Author</Label>
              <Select onValueChange={(value) => setAuthorInterst(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Author for this article" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Author of this article</SelectLabel>
                    {authors?.map((author: { _id: string; name: string }) => (
                      <SelectItem key={author._id} value={author._id}>
                        <div className="flex flex-col items-start">
                          <span className="">{author.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
