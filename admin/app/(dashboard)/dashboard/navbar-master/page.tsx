"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { generateSignature } from "@/lib/signature";

interface NavItem {
  title: string;
  url?: string;
  children?: NavItem[];
}

const slugify = (text: string) =>
  "/" +
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const Navbar = () => {
  const [items, setItems] = useState<NavItem[]>([]);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  // dialog state
  const [open, setOpen] = useState(false);
  const [parentIndex, setParentIndex] = useState<number | null>(null);
  const [childTitle, setChildTitle] = useState("");
  const [childUrl, setChildUrl] = useState("");

  /* -------------------- fetch navbar data -------------------- */

  const fetchNavbar = async () => {
    try {
      const response = await fetch("/api/navbar");
      const data = await response.json();

      if (data.items) {
        setItems(data.items);
      }
    } catch (error) {
      console.error("Error fetching navbar:", error);
      toast.error("Failed to fetch navbar data");
    }
  };

  // Load navbar data on component mount
  useEffect(() => {
    fetchNavbar();
  }, []);

  /* -------------------- parent menu -------------------- */

  const addItem = () => {
    if (!title) return;

    setItems([
      ...items,
      {
        title,
        url: url || slugify(title),
        children: [],
      },
    ]);

    setTitle("");
    setUrl("");
  };

  const deleteItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  /* -------------------- sub menu -------------------- */

  const openSubMenuDialog = (index: number) => {
    setParentIndex(index);
    setChildTitle("");
    setChildUrl("");
    setOpen(true);
  };

  const addSubMenu = () => {
    if (parentIndex === null || !childTitle) return;

    const updated = [...items];
    updated[parentIndex].children?.push({
      title: childTitle,
      url: childUrl || slugify(childTitle),
    });

    setItems(updated);
    setOpen(false);
  };

  const deleteSubMenu = (parentIndex: number, childIndex: number) => {
    const updated = [...items];
    updated[parentIndex].children = updated[parentIndex].children?.filter(
      (_, i) => i !== childIndex,
    );
    setItems(updated);
  };

  const saveNavbar = async () => {
    try {
      const payload = { items };
      const signature = generateSignature(payload);

      const response = await fetch("/api/navbar", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ items }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Navbar saved successfully");
        // Fetch fresh data from database after saving
        await fetchNavbar();
      } else {
        toast.error(data.error || "Failed to save navbar");
      }
    } catch (error) {
      console.error("Error saving navbar:", error);
      toast.error("Failed to save navbar");
    }
  };

  return (
    <section className="max-w-3xl space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-semibold">Navbar Master</h1>

      <Card className="py-4">
        <CardHeader>Add Menu Item</CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Menu title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setUrl(slugify(e.target.value));
            }}
          />

          <Input
            placeholder="URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />

          <Button onClick={addItem}>Add Menu</Button>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card className="py-4">
        <CardHeader>Navbar Preview</CardHeader>
        <CardContent className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="rounded border p-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  {item.title}
                  <span className="ml-2 text-sm text-muted-foreground">
                    {item.url}
                  </span>
                </span>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openSubMenuDialog(index)}
                  >
                    + Sub Menu
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteItem(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {item.children && item.children.length > 0 && (
                <ul className="ml-4 mt-2 space-y-1">
                  {item.children.map((child, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between text-sm text-muted-foreground"
                    >
                      <span>
                        • {child.title} ({child.url})
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteSubMenu(index, i)}
                        className="h-6 px-2"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Button className="w-full" onClick={saveNavbar}>
        Save Navbar
      </Button>

      {/* Sub Menu Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Sub Menu</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input
              placeholder="Sub menu title"
              value={childTitle}
              onChange={(e) => {
                setChildTitle(e.target.value);
                setChildUrl(slugify(e.target.value));
              }}
            />

            <Input
              placeholder="URL"
              value={childUrl}
              onChange={(e) => setChildUrl(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addSubMenu}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Navbar;
