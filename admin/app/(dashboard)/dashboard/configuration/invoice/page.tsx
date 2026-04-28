"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings2,
  Building2,
  FileText,
  Palette,
  Eye,
  Save,
  RotateCcw,
  CheckCircle2,
  Loader2,
  Phone,
  Mail,
  MapPin,
  Hash,
  CreditCard,
  AlignLeft,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import InvoicePreview, {
  DEFAULT_TEMPLATE,
  type InvoiceTemplate,
} from "@/components/InvoicePreview";

// ─── Constants ───────────────────────────────────────────────────────────────

const ACCENT_PRESETS = [
  { color: "#7c3aed", label: "Violet" },
  { color: "#0ea5e9", label: "Sky" },
  { color: "#059669", label: "Emerald" },
  { color: "#dc2626", label: "Red" },
  { color: "#d97706", label: "Amber" },
  { color: "#0f172a", label: "Slate" },
  { color: "#db2777", label: "Pink" },
  { color: "#6d28d9", label: "Purple" },
];

const LOCAL_KEY = "invoice_template_config";

// ─── Page ────────────────────────────────────────────────────────────────────

export default function InvoiceConfigPage() {
  const [template, setTemplate] = useState<InvoiceTemplate>(DEFAULT_TEMPLATE);
  const [activeTab, setActiveTab] = useState<"company" | "bank" | "settings" | "appearance">("company");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);

  const set = (patch: Partial<InvoiceTemplate>) =>
    setTemplate((t) => ({ ...t, ...patch }));

  // ─── Load config: API first, then localStorage fallback ──────────────────

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch("/api/invoice-config");
        if (res.ok) {
          const data = await res.json();
          if (data.config) {
            // Merge with defaults so new fields always have fallback values
            setTemplate({ ...DEFAULT_TEMPLATE, ...data.config });
            // Also update localStorage cache
            localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...DEFAULT_TEMPLATE, ...data.config }));
            setIsLoadingConfig(false);
            return;
          }
        }
      } catch {
        // API unavailable — fall through to localStorage
      }

      // Fallback: load from localStorage
      try {
        const stored = localStorage.getItem(LOCAL_KEY);
        if (stored) setTemplate(JSON.parse(stored));
      } catch { }
      setIsLoadingConfig(false);
    };
    fetchConfig();
  }, []);

  // ─── Save ────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save to localStorage as cache
      localStorage.setItem(LOCAL_KEY, JSON.stringify(template));

      // Persist to API
      const res = await fetch("/api/invoice-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(template),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "API save failed");
      }

      setSaved(true);
      toast.success("Invoice template saved successfully!");
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      // localStorage saved even if API fails → partial success
      toast.error(err.message || "Failed to save template");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setTemplate(DEFAULT_TEMPLATE);
    localStorage.removeItem(LOCAL_KEY);
    toast.success("Template reset to defaults");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => set({ logoUrl: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  // ─── Tabs Config ─────────────────────────────────────────────────────────

  const tabs = [
    { key: "company", label: "Company Info", icon: Building2 },
    { key: "bank", label: "Bank Details", icon: CreditCard },
    { key: "settings", label: "Invoice Settings", icon: Settings2 },
    { key: "appearance", label: "Appearance", icon: Palette },
  ] as const;

  // ─── Render ───────────────────────────────────────────────────────────────

  if (isLoadingConfig) {
    return (
      <div className="container mx-auto py-20 flex items-center justify-center text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading invoice configuration…
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6 animate-in fade-in duration-500">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-violet-100 text-violet-700 rounded-lg">
            <Settings2 className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Invoice Configuration</h1>
            <p className="text-sm text-slate-500">Billing › Invoice Config — Setup your invoice template</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-slate-600"
            onClick={() => setPreviewOpen(!previewOpen)}
          >
            <Eye className="w-4 h-4" />
            {previewOpen ? "Hide Preview" : "Preview"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-slate-600"
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
          <Button
            size="sm"
            className="gap-1.5 bg-violet-600 hover:bg-violet-700 text-white"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? "Saved!" : "Save Template"}
          </Button>
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div className={`grid gap-6 ${previewOpen ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1 max-w-3xl"}`}>

        {/* ── Left: Config Form ── */}
        <div className="space-y-4">
          {/* Tab Bar */}
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg transition-all ${activeTab === key
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* ── Company Info Tab ── */}
          {activeTab === "company" && (
            <div className="bg-white border rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 pb-2 border-b">
                <Building2 className="w-4 h-4 text-violet-600" />
                Company Information
              </div>

              {/* Logo Upload */}
              <div className="space-y-2">
                <Label className="text-xs uppercase text-slate-500 font-semibold">Company Logo</Label>
                <div className="flex items-center gap-4">
                  {template.logoUrl ? (
                    <img src={template.logoUrl} alt="logo" className="h-14 w-14 object-contain border rounded-lg bg-slate-50 p-1" />
                  ) : (
                    <div className="h-14 w-14 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center bg-slate-50">
                      <Building2 className="w-5 h-5 text-slate-300" />
                    </div>
                  )}
                  <div>
                    <label className="cursor-pointer">
                      <span className="text-xs bg-slate-100 hover:bg-slate-200 transition px-3 py-1.5 rounded-md text-slate-600 font-medium">
                        Upload Logo
                      </span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    </label>
                    {template.logoUrl && (
                      <button
                        className="ml-2 text-xs text-red-500 hover:underline"
                        onClick={() => set({ logoUrl: "" })}
                      >
                        Remove
                      </button>
                    )}
                    <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 2MB</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Building2 className="w-3 h-3" /> Company Name *
                  </Label>
                  <Input
                    placeholder="Acme Technologies Pvt. Ltd."
                    value={template.companyName}
                    onChange={(e) => set({ companyName: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Tagline</Label>
                  <Input
                    placeholder="Building digital products that matter"
                    value={template.companyTagline}
                    onChange={(e) => set({ companyTagline: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Mail className="w-3 h-3" /> Email
                  </Label>
                  <Input
                    type="email"
                    placeholder="billing@company.com"
                    value={template.companyEmail}
                    onChange={(e) => set({ companyEmail: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Phone className="w-3 h-3" /> Phone
                  </Label>
                  <Input
                    placeholder="+91 98765 43210"
                    value={template.companyPhone}
                    onChange={(e) => set({ companyPhone: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Address
                  </Label>
                  <Textarea
                    placeholder="123 Business Park, Ahmedabad, Gujarat - 380001"
                    className="resize-none h-16"
                    value={template.companyAddress}
                    onChange={(e) => set({ companyAddress: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Hash className="w-3 h-3" /> GST Number
                  </Label>
                  <Input
                    placeholder="24XXXXX1234X1ZX"
                    className="font-mono"
                    value={template.companyGstNo}
                    onChange={(e) => set({ companyGstNo: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                    <Hash className="w-3 h-3" /> PAN Number
                  </Label>
                  <Input
                    placeholder="XXXXX1234X"
                    className="font-mono"
                    value={template.companyPan}
                    onChange={(e) => set({ companyPan: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Website</Label>
                  <Input
                    placeholder="https://www.company.com"
                    value={template.companyWebsite}
                    onChange={(e) => set({ companyWebsite: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── Bank Details Tab ── */}
          {activeTab === "bank" && (
            <div className="bg-white border rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 pb-2 border-b">
                <CreditCard className="w-4 h-4 text-violet-600" />
                Bank Details
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Account Holder Name</Label>
                  <Input
                    placeholder="Acme Technologies Pvt. Ltd."
                    value={template.accountHolderName}
                    onChange={(e) => set({ accountHolderName: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Bank Name</Label>
                  <Input
                    placeholder="HDFC Bank"
                    value={template.bankName}
                    onChange={(e) => set({ bankName: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">IFSC Code</Label>
                  <Input
                    placeholder="HDFC0001234"
                    className="font-mono"
                    value={template.ifscCode}
                    onChange={(e) => set({ ifscCode: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Account Number</Label>
                  <Input
                    placeholder="XXXXXXXXXXXX"
                    className="font-mono"
                    value={template.accountNumber}
                    onChange={(e) => set({ accountNumber: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">UPI ID (optional)</Label>
                  <Input
                    placeholder="company@hdfcbank"
                    value={template.upiId}
                    onChange={(e) => set({ upiId: e.target.value })}
                  />
                </div>
              </div>

              {/* Show/hide bank section toggle */}
              <div className="flex items-center justify-between bg-slate-50 border rounded-lg px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Show Bank Details on Invoice</p>
                  <p className="text-xs text-slate-400">Display bank details section in generated invoices</p>
                </div>
                <Switch
                  checked={template.showBankDetails}
                  onCheckedChange={(v) => set({ showBankDetails: v })}
                />
              </div>
            </div>
          )}

          {/* ── Invoice Settings Tab ── */}
          {activeTab === "settings" && (
            <div className="bg-white border rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 pb-2 border-b">
                <Settings2 className="w-4 h-4 text-violet-600" />
                Invoice Settings
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Invoice Prefix</Label>
                  <Input
                    placeholder="INV"
                    className="font-mono"
                    value={template.invoicePrefix}
                    onChange={(e) => set({ invoicePrefix: e.target.value.toUpperCase() })}
                  />
                  <p className="text-xs text-slate-400">e.g. {template.invoicePrefix || "INV"}-2024-0001</p>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Default Due Days</Label>
                  <Input
                    type="number"
                    min={1}
                    max={365}
                    value={template.defaultDueDays}
                    onChange={(e) => set({ defaultDueDays: Number(e.target.value) })}
                  />
                  <p className="text-xs text-slate-400">Days after invoice date</p>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Default GST %</Label>
                  <Select
                    value={String(template.defaultGstPercent)}
                    onValueChange={(v) => set({ defaultGstPercent: Number(v) })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0% (Exempt)</SelectItem>
                      <SelectItem value="5">5%</SelectItem>
                      <SelectItem value="12">12%</SelectItem>
                      <SelectItem value="18">18%</SelectItem>
                      <SelectItem value="28">28%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                  <AlignLeft className="w-3 h-3" /> Default Notes
                </Label>
                <Textarea
                  placeholder="Thank you for your business!"
                  className="resize-none h-20"
                  value={template.defaultNotes}
                  onChange={(e) => set({ defaultNotes: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-slate-500 font-semibold flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Terms & Conditions
                </Label>
                <Textarea
                  placeholder="Enter terms and conditions..."
                  className="resize-none h-28 font-mono text-xs"
                  value={template.termsAndConditions}
                  onChange={(e) => set({ termsAndConditions: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* ── Appearance Tab ── */}
          {activeTab === "appearance" && (
            <div className="bg-white border rounded-xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700 pb-2 border-b">
                <Palette className="w-4 h-4 text-violet-600" />
                Appearance
              </div>

              {/* Accent Color */}
              <div className="space-y-3">
                <Label className="text-xs uppercase text-slate-500 font-semibold">Accent Color</Label>
                <div className="flex flex-wrap gap-2">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.color}
                      onClick={() => set({ accentColor: p.color })}
                      className={`w-8 h-8 rounded-lg border-2 transition-all ${template.accentColor === p.color
                        ? "border-slate-800 scale-110"
                        : "border-transparent hover:scale-105"
                        }`}
                      style={{ backgroundColor: p.color }}
                      title={p.label}
                    />
                  ))}
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={template.accentColor}
                      onChange={(e) => set({ accentColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200"
                      title="Custom color"
                    />
                    <span className="text-xs font-mono text-slate-500">{template.accentColor}</span>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                {[
                  {
                    key: "showLogo" as const,
                    label: "Show Logo",
                    desc: "Display company logo on invoice header",
                  },
                  {
                    key: "showBankDetails" as const,
                    label: "Show Bank Details",
                    desc: "Display bank details section",
                  },
                  {
                    key: "showSignature" as const,
                    label: "Show Signature Line",
                    desc: "Display authorized signatory section",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between bg-slate-50 border rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-700">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <Switch
                      checked={template[item.key]}
                      onCheckedChange={(v) => set({ [item.key]: v })}
                    />
                  </div>
                ))}
              </div>

              {/* Signature Label */}
              {template.showSignature && (
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-slate-500 font-semibold">Signature Label</Label>
                  <Input
                    placeholder="Authorized Signatory"
                    value={template.signatureLabel}
                    onChange={(e) => set({ signatureLabel: e.target.value })}
                  />
                </div>
              )}

              {/* Footer Text */}
              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-slate-500 font-semibold">Footer Text</Label>
                <Input
                  placeholder="Thank you for choosing us."
                  value={template.footerText}
                  onChange={(e) => set({ footerText: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* ── Tip Banner ── */}
          <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
            <p className="text-xs text-violet-700">
              This template is automatically applied when generating invoices from the{" "}
              <span className="font-semibold">/billing/invoice</span> page. Save your changes to update the defaults.
            </p>
          </div>
        </div>

        {/* ── Right: Preview ── */}
        {previewOpen && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-600">Live Preview</span>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Sample data</span>
            </div>
            <div className="sticky top-6">
              <InvoicePreview template={template} showPrintButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}