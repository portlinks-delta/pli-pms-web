"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Pencil, Trash2, Eye, LayoutTemplate, Star, FileImage, CheckCircle2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import LetterheadPreview, { DEFAULT_LETTERHEAD, LetterheadTemplate } from "@/components/LetterheadPreview";
import { usePdfRenderer } from "@/lib/hooks/usePdfRenderer";

/** Renders a PDF's first page as an image thumbnail */
function PdfThumbnail({ fileName }: { fileName: string }) {
  const { dataUrl, isLoading, error } = usePdfRenderer(`/api/upload/${fileName}`);

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 text-red-500 p-2 text-center">
        <FileText className="w-6 h-6 opacity-50" />
        <span className="text-[10px] font-medium mt-1">Preview Failed</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center relative bg-white">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 z-10 backdrop-blur-[1px]">
          <div className="flex flex-col items-center gap-1">
            <FileText className="w-6 h-6 text-blue-400 animate-pulse" />
            <span className="text-[9px] text-slate-400 font-medium">Loading PDF...</span>
          </div>
        </div>
      )}
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="PDF Preview"
          className="w-full h-full object-contain shadow-sm"
        />
      ) : (
        !isLoading && <FileText className="w-8 h-8 text-slate-200" />
      )}
    </div>
  );
}

export default function LetterheadConfigPage() {
  const [letterheads, setLetterheads] = useState<LetterheadTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<LetterheadTemplate>(DEFAULT_LETTERHEAD);
  const [isEditing, setIsEditing] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<LetterheadTemplate | null>(null);

  useEffect(() => {
    fetchLetterheads();
  }, []);

  const fetchLetterheads = async () => {
    try {
      const res = await fetch("/api/letterhead-config");
      const data = await res.json();
      if (res.ok) {
        setLetterheads(data.config || []);
      }
    } catch {
      toast.error("Failed to fetch letterheads");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormData(DEFAULT_LETTERHEAD);
    setIsEditing(false);
    setIsOpen(true);
  };

  const handleOpenEdit = (l: LetterheadTemplate) => {
    setFormData(l);
    setIsEditing(true);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(DEFAULT_LETTERHEAD);
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast.error("Template name is required");
      return;
    }

    try {
      const url = isEditing && formData._id
        ? `/api/letterhead-config/${formData._id}`
        : "/api/letterhead-config";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to save");

      toast.success(`Letterhead ${isEditing ? "updated" : "created"} successfully`);
      handleClose();
      fetchLetterheads();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await fetch(`/api/letterhead-config/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Letterhead deleted");
      fetchLetterheads();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const setConfig = (patch: Partial<LetterheadTemplate>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setConfig({ logoUrl: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const handleLetterheadFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const isPdf = file.type === "application/pdf";
    const isImage = file.type.startsWith("image/");
    if (!isPdf && !isImage) {
      toast.error("Please upload an image (PNG/JPEG) or a PDF file.");
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    const toastId = toast.loading(`Uploading ${isPdf ? "PDF" : "image"}...`);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formDataUpload,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setConfig({
        letterheadImageUrl: data.fileName,
        letterheadFileType: isPdf ? "pdf" : "image",
      });
      toast.success(`Letterhead ${isPdf ? "PDF" : "background"} uploaded!`, { id: toastId });
    } catch (err: any) {
      toast.error(err.message, { id: toastId });
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
            <LayoutTemplate className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Letterhead Templates</h1>
            <p className="text-sm text-slate-500">Manage letterhead layouts for your quotations.</p>
          </div>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all hover:shadow-md">
          <Plus className="w-4 h-4" />
          New Template
        </Button>
      </div>

      <div className="bg-white border rounded-lg shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Template Name</TableHead>
              <TableHead>Brand Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Default</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  Loading templates...
                </TableCell>
              </TableRow>
            ) : letterheads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-slate-500">
                  No templates found. Create your first letterhead.
                </TableCell>
              </TableRow>
            ) : (
              letterheads.map((l) => (
                <TableRow key={l._id}>
                  <TableCell className="font-medium text-slate-800">{l.name}</TableCell>
                  <TableCell className="text-slate-600">{l.brandName || "-"}</TableCell>
                  <TableCell>
                    {l.letterheadImageUrl ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border">
                        {l.letterheadFileType === "pdf" ? (
                          <>
                            <FileText className="w-3 h-3 text-red-500" />
                            PDF
                          </>
                        ) : (
                          <>
                            <FileImage className="w-3 h-3 text-blue-500" />
                            Image
                          </>
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100">
                        <LayoutTemplate className="w-3 h-3" />
                        Standard
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {l.isDefault ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        <Star className="w-3 h-3" />
                        Default
                      </span>
                    ) : (
                      <span className="text-slate-400 text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-blue-600"
                        title="Preview"
                        onClick={() => {
                          setPreviewTemplate(l);
                          setPreviewOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-slate-600"
                        title="Edit"
                        onClick={() => handleOpenEdit(l)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        title="Delete"
                        onClick={() => handleDelete(l._id!, l.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* CREATE / EDIT DIALOG */}
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Letterhead" : "Create Letterhead"}</DialogTitle>
            <DialogDescription>
              Configure the appearance and details of your letterhead.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
            {/* Left: Form */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Template Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setConfig({ name: e.target.value })}
                  placeholder="e.g. Standard Letterhead"
                />
              </div>

              <div className="flex items-center justify-between border rounded-lg p-3 bg-slate-50">
                <div>
                  <div className="font-semibold text-sm">Set as Default</div>
                  <div className="text-xs text-slate-500">Automatically use this template for new quotes.</div>
                </div>
                <Switch
                  checked={formData.isDefault}
                  onCheckedChange={(v) => setConfig({ isDefault: v })}
                />
              </div>

              <div className="border-t pt-4 space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <FileImage className="w-4 h-4" /> Template Options
                </h3>

                <div className="space-y-4">
                  <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 space-y-3">
                    <Label className="text-xs font-bold uppercase text-blue-600 tracking-wider">Background Template (Image or PDF)</Label>
                    <div className="flex flex-col gap-3">
                      {formData.letterheadImageUrl ? (
                        <div className="relative group rounded-lg overflow-hidden border bg-white shadow-sm flex items-center justify-center aspect-[210/297] h-[150px] mx-auto">
                          {formData.letterheadFileType === "pdf" ? (
                            <PdfThumbnail fileName={formData.letterheadImageUrl} />
                          ) : (
                            <img
                              src={`/api/upload/${formData.letterheadImageUrl}`}
                              alt="Letterhead background"
                              className="w-full h-full object-contain"
                            />
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => setConfig({ letterheadImageUrl: "", letterheadFileType: "image" })}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-blue-200 rounded-xl p-6 transition-all hover:bg-blue-50/50 flex flex-col items-center justify-center gap-2">
                          <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                            <Plus className="w-4 h-4" />
                          </div>
                          <div className="text-center">
                            <p className="text-[11px] font-semibold text-blue-800">No background template</p>
                            <p className="text-[10px] text-blue-500">Upload a PNG/JPEG image or a PDF letterhead</p>
                          </div>
                          <label className="mt-1 cursor-pointer">
                            <span className="text-xs bg-blue-600 text-white px-4 py-1.5 rounded-full font-bold shadow-sm hover:bg-blue-700 transition-colors inline-block">Upload Image / PDF</span>
                            <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleLetterheadFileUpload} />
                          </label>
                        </div>
                      )}

                      {formData.letterheadImageUrl && (
                        <div className="p-2 border rounded-lg bg-emerald-50 border-emerald-100 flex items-center gap-2">
                          {formData.letterheadFileType === "pdf" ? (
                            <FileText className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          )}
                          <span className="text-[10px] font-bold text-emerald-800 uppercase">
                            {formData.letterheadFileType === "pdf" ? "PDF Template Active" : "Background Image Active"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!formData.letterheadImageUrl && (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="space-y-2">
                        <Label>Company Logo</Label>
                        <div className="flex items-center gap-4">
                          {formData.logoUrl ? (
                            <img src={formData.logoUrl} alt="logo" className="h-12 w-12 object-contain border rounded p-1" />
                          ) : (
                            <div className="h-12 w-12 border-2 border-dashed flex items-center justify-center text-xs text-slate-400">
                              None
                            </div>
                          )}
                          <label className="cursor-pointer">
                            <span className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md font-medium text-slate-700">Upload Logo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                          </label>
                          {formData.logoUrl && (
                            <button className="text-xs text-red-500" onClick={() => setConfig({ logoUrl: "" })}>Remove</button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border rounded-lg p-3 bg-slate-50 mt-2">
                        <div>
                          <div className="font-semibold text-sm">Show Background Watermark</div>
                          <div className="text-xs text-slate-500">Display low opacity logo in the center.</div>
                        </div>
                        <Switch
                          checked={formData.showWatermark}
                          onCheckedChange={(v) => setConfig({ showWatermark: v })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {!formData.letterheadImageUrl && (
                  <>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Brand Name</Label>
                      <Input
                        value={formData.brandName}
                        onChange={(e) => setConfig({ brandName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Tagline</Label>
                      <Input
                        value={formData.tagline}
                        onChange={(e) => setConfig({ tagline: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Theme Color</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={formData.themeColor}
                          onChange={(e) => setConfig({ themeColor: e.target.value })}
                          className="w-9 h-9 rounded border cursor-pointer"
                        />
                        <Input
                          value={formData.themeColor}
                          onChange={(e) => setConfig({ themeColor: e.target.value })}
                          className="font-mono text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>GST Number</Label>
                      <Input
                        value={formData.gstNo}
                        onChange={(e) => setConfig({ gstNo: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </div>

              {!formData.letterheadImageUrl && (
                <div className="border-t pt-4 space-y-4 animate-in fade-in duration-300">
                  <h3 className="text-sm font-semibold">Footer Options</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5 col-span-2">
                      <Label>Address</Label>
                      <Textarea
                        className="resize-none h-16"
                        value={formData.address}
                        onChange={(e) => setConfig({ address: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Phone</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setConfig({ phone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setConfig({ email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Website</Label>
                      <Input
                        value={formData.website}
                        onChange={(e) => setConfig({ website: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Bottom Footer Text</Label>
                      <Input
                        value={formData.bottomText}
                        onChange={(e) => setConfig({ bottomText: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Live Preview */}
            <div className="hidden lg:block bg-slate-50 p-4 rounded-xl border">
              <h3 className="text-sm font-semibold mb-4 text-center">Live Preview</h3>
              <LetterheadPreview template={formData} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSave}>{isEditing ? "Save Changes" : "Create Template"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* FULL SCREEN PREVIEW DIALOG */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Preview - {previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          <div className="bg-slate-100 p-8 rounded-lg flex justify-center min-h-[70vh]">
            <div className="w-full max-w-4xl shadow-xl">
              {previewTemplate && <LetterheadPreview template={previewTemplate} showPrintButton />}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
