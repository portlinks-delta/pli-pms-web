"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { generateSignature } from "@/lib/signature";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { uploadLocalImage } from "@/lib/uploadLocalImage";

// ─── Types ────────────────────────────────────────────────────────────────────

type PopupTrigger = "onLoad" | "onRefresh" | "timeBased";
type Placement = "sidebar" | "inBetween" | "header" | "footer" | "popup";
type TargetPage = "news" | "blogs" | "home";

interface AdForm {
  title: string;
  description: string;
  image: string;
  cta: string;
  ctaUrl: string;
  targetPage: TargetPage;
  placement: Placement;
  isActive: boolean;
  scheduledFor: Date | null;
  expiresAt: Date | null;
  popupTrigger: PopupTrigger | null;
  popupDelay: number | null;
  popupFrequency: number | null;
  displayDuration: number | null; // ← added
}

const defaultForm: AdForm = {
  title: "",
  description: "",
  image: "",
  cta: "",
  ctaUrl: "",
  targetPage: "news",
  placement: "sidebar",
  isActive: true,
  scheduledFor: null,
  expiresAt: null,
  popupTrigger: null,
  popupDelay: null,
  popupFrequency: null,
  displayDuration: 5000, // ← added
};

// ─── Edit Page ────────────────────────────────────────────────────────────────

export default function EditAdPage() {
  const router = useRouter();
  const [form, setForm] = useState<AdForm>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const params = useParams();
  const id = params.id;

  const isPopupPlacement = form.placement === "popup";

  const setField = <K extends keyof AdForm>(key: K, value: AdForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleDateChange = (key: "scheduledFor" | "expiresAt", value: string) =>
    setField(key, value ? new Date(value) : null);

  const handleNumberChange = (
    key: "popupDelay" | "popupFrequency" | "displayDuration", // ← added displayDuration
    value: string,
  ) => {
    const parsed = value === "" ? null : parseInt(value, 10);
    setField(key, isNaN(parsed as number) ? null : parsed);
  };

  const handlePlacementChange = (value: Placement) => {
    setForm((prev) => ({
      ...prev,
      placement: value,
      popupTrigger: value !== "popup" ? null : prev.popupTrigger,
      popupDelay: value !== "popup" ? null : prev.popupDelay,
      popupFrequency: value !== "popup" ? null : prev.popupFrequency,
    }));
  };

  const toDatetimeLocal = (date: Date | null) =>
    date ? new Date(date).toISOString().slice(0, 16) : "";

  // ── Fetch existing ad ───────────────────────────────────────────────────────
  useEffect(() => {
    const fetchAd = async () => {
      try {
        const res = await fetch(`/api/ads/${id}`, { credentials: "include" });
        const ad = await res.json();
        if (!res.ok) {
          toast.error(ad.message);
          router.push("/dashboard/ads-master");
          return;
        }
        setForm({
          title: ad.text ?? "",
          description: ad.description ?? "",
          image: ad.images?.[0] ?? "",
          cta: ad.cta ?? "",
          ctaUrl: ad.ctaUrl ?? "",
          targetPage: (ad.targetPage?.[0] ?? "news") as TargetPage,
          placement: (ad.placement ?? "sidebar") as Placement,
          isActive: ad.isActive ?? true,
          scheduledFor: ad.scheduledFor ? new Date(ad.scheduledFor) : null,
          expiresAt: ad.expiresAt ? new Date(ad.expiresAt) : null,
          popupTrigger: (ad.popupTrigger ?? null) as PopupTrigger | null,
          popupDelay: ad.popupDelay ?? null,
          popupFrequency: ad.popupFrequency ?? null,
          displayDuration: ad.displayDuration ?? 5000, // ← added
        });
      } catch (error: any) {
        toast.error("Error: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [id, router]);

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = (): string | null => {
    if (!form.title.trim()) return "Ad title is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.cta.trim()) return "CTA text is required.";
    if (!form.ctaUrl.trim()) return "CTA URL is required.";
    if (isPopupPlacement && !form.popupTrigger)
      return "Popup trigger is required when placement is Popup.";
    if (
      form.scheduledFor &&
      form.expiresAt &&
      form.expiresAt <= form.scheduledFor
    )
      return "Expires At must be after Scheduled For.";
    return null;
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        text: form.title,
        description: form.description,
        images: form.image ? [form.image] : [],
        cta: form.cta,
        ctaUrl: form.ctaUrl,
        targetPage: [form.targetPage],
        placement: form.placement,
        isActive: form.isActive,
        isPopup: isPopupPlacement,
        scheduledFor: form.scheduledFor ?? null,
        expiresAt: form.expiresAt ?? null,
        popupTrigger: isPopupPlacement ? (form.popupTrigger ?? null) : null,
        popupDelay: isPopupPlacement ? (form.popupDelay ?? null) : null,
        popupFrequency: isPopupPlacement ? (form.popupFrequency ?? null) : null,
        displayDuration: form.displayDuration, // ← added
      };

      const signature = generateSignature(payload);
      const res = await fetch(`/api/ads/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature ?? "",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Ad updated successfully");
        router.push("/dashboard/ads-master");
      } else {
        const errMsg =
          typeof data.message === "string"
            ? data.message
            : typeof data.error === "string"
              ? data.error
              : JSON.stringify(data.message ?? data.error ?? "Unknown error");
        toast.error(errMsg);
      }
    } catch (err: any) {
      toast.error("Failed to update ad: " + (err?.message ?? String(err)));
    } finally {
      setSaving(false);
    }
  };

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] gap-3 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading advertisement…</span>
      </div>
    );
  }

  // ── UI ──────────────────────────────────────────────────────────────────────
  return (
    <section className="max-w-4xl p-6 space-y-8">
      {/* Header */}
      <div className="border-b pb-4">
        <h1 className="text-2xl font-bold">Edit Advertisement</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure your ad details and placement
        </p>
      </div>

      {/* ── Basic Info ── */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Basic Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="title">
              Ad Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              placeholder="Enter Ad Title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-red-500">*</span>
            </Label>
            <Input
              id="description"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Enter Ad Description"
            />
          </div>
        </div>
      </div>

      {/* ── Media & Links ── */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Media & Links
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="image">Image URL</Label>
            <Input
              id="cover-image"
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const url = await uploadLocalImage(file);
                  setField("image", url);
                  toast.success("Cover image uploaded");
                } catch (error: any) {
                  console.error(error);
                  toast.error(error.message || "Image upload failed");
                }
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cta">
              CTA Text <span className="text-red-500">*</span>
            </Label>
            <Input
              id="cta"
              value={form.cta}
              onChange={(e) => setField("cta", e.target.value)}
              placeholder="Learn More / Buy Now"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="ctaUrl">
              CTA URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="ctaUrl"
              value={form.ctaUrl}
              onChange={(e) => setField("ctaUrl", e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      {/* ── Scheduling ── */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Scheduling
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="scheduledFor">Schedule For</Label>
            <Input
              id="scheduledFor"
              type="datetime-local"
              value={toDatetimeLocal(form.scheduledFor)}
              onChange={(e) => handleDateChange("scheduledFor", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiresAt">Expires At</Label>
            <Input
              id="expiresAt"
              type="datetime-local"
              value={toDatetimeLocal(form.expiresAt)}
              onChange={(e) => handleDateChange("expiresAt", e.target.value)}
              min={toDatetimeLocal(form.scheduledFor)}
            />
          </div>
        </div>
      </div>

      {/* ── Placement & Targeting ── */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider">
          Placement & Targeting
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Target Page</Label>
            <Select
              value={form.targetPage}
              onValueChange={(v) => setField("targetPage", v as TargetPage)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select target page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="news">News</SelectItem>
                <SelectItem value="blogs">Blogs</SelectItem>
                <SelectItem value="home">Home</SelectItem>
                <SelectItem value="/">All (/)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Placement</Label>
            <Select
              value={form.placement}
              onValueChange={(v) => handlePlacementChange(v as Placement)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select placement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sidebar">Sidebar</SelectItem>
                <SelectItem value="inBetween">In Between Content</SelectItem>
                <SelectItem value="header">Header</SelectItem>
                <SelectItem value="footer">Footer</SelectItem>
                <SelectItem value="popup">Popup</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Switch
              id="isActive"
              checked={form.isActive}
              onCheckedChange={(v) => setField("isActive", v)}
            />
            <Label htmlFor="isActive" className="cursor-pointer">
              Active Ad
            </Label>
          </div>

          {/* ── Display Duration ── */}
          <div className="space-y-2">
            <Label htmlFor="displayDuration">
              Display Duration{" "}
              <span className="font-normal text-muted-foreground">
                (milliseconds)
              </span>
            </Label>
            <Input
              id="displayDuration"
              type="number"
              min={1000}
              step={500}
              value={form.displayDuration ?? ""}
              onChange={(e) =>
                handleNumberChange("displayDuration", e.target.value)
              }
              placeholder="5000 = 5 seconds"
            />
            <p className="text-xs text-muted-foreground">
              How long this ad shows per carousel slide before auto-advancing.
            </p>
          </div>
        </div>
      </div>

      {/* ── Popup Config (only when placement = popup) ── */}
      {isPopupPlacement && (
        <div className="">
          <h2 className="text-xs font-semibold uppercase tracking-wider">
            Popup Configuration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>
                Popup Trigger <span className="text-red-500">*</span>
              </Label>
              <Select
                value={form.popupTrigger ?? ""}
                onValueChange={(v) =>
                  setField("popupTrigger", (v || null) as PopupTrigger | null)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select trigger" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="onLoad">On Load</SelectItem>
                  <SelectItem value="onRefresh">On Refresh</SelectItem>
                  <SelectItem value="timeBased">Time Based</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400">
                {form.popupTrigger === "onLoad" &&
                  "Shows when the page first loads."}
                {form.popupTrigger === "onRefresh" &&
                  "Shows each time the user refreshes or revisits."}
                {form.popupTrigger === "timeBased" &&
                  "Shows after a delay, then repeats at a set interval."}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="popupDelay">
                Popup Delay{" "}
                <span className="font-normal text-gray-400">
                  (milliseconds)
                </span>
              </Label>
              <Input
                id="popupDelay"
                type="number"
                min={0}
                step={500}
                value={form.popupDelay ?? ""}
                onChange={(e) =>
                  handleNumberChange("popupDelay", e.target.value)
                }
                placeholder="e.g. 3000 = 3 seconds"
              />
              <p className="text-xs text-gray-400">
                How long to wait before showing. Leave blank for immediate.
              </p>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="popupFrequency">
                Popup Frequency{" "}
                <span className="font-normal text-gray-400">
                  {form.popupTrigger === "timeBased"
                    ? "(milliseconds between repeats)"
                    : "(every N page loads/visits)"}
                </span>
              </Label>
              <Input
                id="popupFrequency"
                type="number"
                min={1}
                step={form.popupTrigger === "timeBased" ? 1000 : 1}
                value={form.popupFrequency ?? ""}
                onChange={(e) =>
                  handleNumberChange("popupFrequency", e.target.value)
                }
                placeholder={
                  form.popupTrigger === "timeBased"
                    ? "e.g. 30000 = repeat every 30s"
                    : "e.g. 3 = show every 3rd visit"
                }
              />
              <p className="text-xs text-gray-400">
                {form.popupTrigger === "timeBased"
                  ? "Interval in ms between each re-show. Leave blank to show only once."
                  : "Show popup once every N page loads or visits. Leave blank to show every time."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Submit ── */}
      <div className="pt-6 border-t">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full md:w-auto px-8"
          size="lg"
        >
          {saving ? "Saving…" : "Update Ad"}
        </Button>
      </div>
    </section>
  );
}
