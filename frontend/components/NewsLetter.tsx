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
import { Checkbox } from "./ui/checkbox";
import { generateSignature } from "@/lib/signature";

export default function SubscribeNewsletter() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interests: "",
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [authorInterst, setAuthorInterst] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);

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
      const payload = {
        email: form.email,
        status: "subscribed",
        name: form.name,
        phone: form.phone,
        interests: selectedTags,
        authorInterst: authorInterst || null,
      };
      const signature = generateSignature(payload);
      console.log("signature", signature)
      const res = await fetch("/api/subscribe", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({
          name: form.name,
          status: "subscribed",
          email: form.email,
          phone: form.phone,
          interests: selectedTags,
          authorInterst: authorInterst || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) return toast.error(data.error || "Subscription failed");

      toast.success("Subscribed successfully 🎉");
      setForm({ name: "", email: "", phone: "", interests: "" });
      setInput("");
    } catch (error) {
      console.error(error);
      toast.error("Server error. Try again.");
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

  const { data: availableTags = [] } = useQuery({
    queryKey: ["newsletter-tags"],
    queryFn: async () => {
      const res = await fetch(`/api/news/tags`);
      const data = await res.json();
      return data;
    },
  });
  return (
    <section className="flex flex-col items-center justify-center relative my-20 px-5 max-w-5xl mx-auto rounded border py-16">
      <h6 className="text-center text-lg my-2 text-primary">Newsletter</h6>
      <h2 className="text-2xl font-semibold max-w-md mx-auto mb-6 text-center">
        Subscribe to our newsletter & get the latest news
      </h2>

      <div className="">
        <Dialog>
          <DialogTrigger asChild>
            <Button size="lg">Subscribe</Button>
          </DialogTrigger>

          <DialogContent className="">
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

                {selectedTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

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
                            {availableTags.map(
                              (tag: { _id: string; title: string }) => (
                                <div
                                  key={tag._id.toString()}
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
                              ),
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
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
