import React, { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Printer, FileText, Loader2 } from "lucide-react";
import { usePdfRenderer } from "@/lib/hooks/usePdfRenderer";

export interface LetterheadTemplate {
  _id?: string;
  name: string;
  isDefault: boolean;
  logoUrl: string;
  brandName: string;
  tagline: string;
  gstNo: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  bottomText: string;
  themeColor: string;
  showWatermark: boolean;
  letterheadImageUrl: string;
  letterheadFileType: "image" | "pdf";
}

export const DEFAULT_LETTERHEAD: LetterheadTemplate = {
  name: "Standard Letterhead",
  isDefault: false,
  logoUrl: "",
  brandName: "Your Brand",
  tagline: "Lorem ipsum dolor sit amet",
  gstNo: "",
  address: "123 Street Name, City Name, State, Country",
  phone: "123-456-7890",
  website: "www.example.com",
  email: "hello@example.com",
  bottomText: "",
  themeColor: "#000000",
  showWatermark: false,
  letterheadImageUrl: "",
  letterheadFileType: "image",
};

/**
 * Resolves the letterhead background and loading state.
 */
function useLetterheadBackground(template: LetterheadTemplate) {
  const isPdf = template.letterheadFileType === "pdf" && !!template.letterheadImageUrl;
  const isImage = template.letterheadFileType === "image" && !!template.letterheadImageUrl;

  const pdfUrl = isPdf
    ? template.letterheadImageUrl.startsWith("data:")
      ? template.letterheadImageUrl
      : `/api/upload/${template.letterheadImageUrl}`
    : null;

  const { dataUrl: pdfImage, isLoading: isPdfLoading, error: pdfError } = usePdfRenderer(pdfUrl);

  if (!template.letterheadImageUrl) return { url: null, isLoading: false, error: null };

  if (isPdf) {
    return { url: pdfImage, isLoading: isPdfLoading, error: pdfError };
  }

  // Image file — return direct URL
  const imageUrl = template.letterheadImageUrl.startsWith("data:")
    ? template.letterheadImageUrl
    : `/api/upload/${template.letterheadImageUrl}`;

  return { url: imageUrl, isLoading: false, error: null };
}

interface LetterheadPreviewProps {
  template: LetterheadTemplate;
  showPrintButton?: boolean;
}

export default function LetterheadPreview({
  template,
  showPrintButton = false,
}: LetterheadPreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const { url: backgroundUrl, isLoading, error } = useLetterheadBackground(template);

  // Generate today's date in format: DD : MM : YYYY
  const today = new Date();
  const formattedDate = `${String(today.getDate()).padStart(2, "0")} : ${String(
    today.getMonth() + 1
  ).padStart(2, "0")} : ${today.getFullYear()}`;

  const handlePrint = () => {
    if (!printRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Letterhead - ${template.name}</title>
          <style>
            *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; 
              color: #1e293b; 
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important;
            }
            .a4-container {
              width: 210mm;
              height: 297mm;
              margin: 0 auto;
              position: relative;
              background-color: white;
            }
            
            @media print {
              @page {
                size: A4;
                margin: 0;
              }
              body { margin: 0; padding: 0; }
              .a4-container {
                 box-shadow: none !important;
                 border: none !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="a4-container">
            ${printRef.current.innerHTML}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <div className="space-y-3">
      {/* 
        This is an A4 ratio container (210mm x 297mm). 1 aspect ratio = 1/√2 = 0.707
        For web viewing, we'll scale it down to fit the preview panel, but keep the aspect ratio.
      */}
      <div
        ref={printRef}
        className="w-full bg-white shadow-lg relative border overflow-hidden"
        style={{ aspectRatio: "210/297", containerType: "inline-size" }}
      >
        {/* Background Watermark */}
        {template.showWatermark && template.logoUrl && !template.letterheadImageUrl && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-15 select-none z-0">
            <img
              src={template.logoUrl}
              alt="Watermark"
              className="w-[60%] h-auto object-contain pointer-events-none"
            />
          </div>
        )}

        {/* Ready-made Letterhead Background (Image or PDF rendered as image) */}
        {backgroundUrl && (
          <div className="absolute inset-0 z-0">
            <img
              src={backgroundUrl}
              alt="Letterhead Background"
              className="w-full h-full object-fill pointer-events-none"
            />
          </div>
        )}

        {/* Loading / Error States for PDF background */}
        {isLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin opacity-50" />
            <p className="text-[2cqw] font-semibold text-slate-400 mt-[2cqw]">Rendering PDF...</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-red-50/50">
            <FileText className="w-12 h-12 text-red-300" />
            <p className="text-[2cqw] font-bold text-red-500 mt-[2cqw]">Failed to load PDF</p>
          </div>
        )}

        {/* Header Section */}
        {!template.letterheadImageUrl && (
          <div className="px-[5cqw] pt-[6cqw] flex justify-between items-start absolute w-full top-0">
            <div className="flex flex-col gap-[1cqw] max-w-[50%]">
              <div className="flex items-center gap-[1.5cqw]">
                {template.logoUrl && (
                  <img
                    src={template.logoUrl}
                    alt="Logo"
                    className="h-[8cqw] w-[8cqw] object-contain"
                  />
                )}
                {template.brandName && (
                  <h1
                    className="font-bold tracking-tight leading-tight whitespace-pre-wrap text-[3.77cqw]"
                    style={{ color: template.themeColor }}
                  >
                    {template.brandName}
                  </h1>
                )}
              </div>
              {template.tagline && (
                <p className="opacity-60 text-slate-500 max-w-[80%] mt-[1cqw] text-[1.76cqw]">
                  {template.tagline}
                </p>
              )}
            </div>
            <div className="font-semibold text-slate-600 mt-[1cqw] text-[1.5cqw]">
              Date : {formattedDate}
            </div>
          </div>
        )}

        {/* Footer Section */}
        {!template.letterheadImageUrl && (
          <div className="absolute w-full bottom-0 left-0 px-[5cqw] pb-[6cqw]">
            {/* Main Footer Separator Line */}
            <div
              className="w-full mb-[2cqw]"
              style={{ backgroundColor: template.themeColor, height: "clamp(1px, 0.25cqw, 2px)" }}
            />

            <div className="grid grid-cols-4 gap-[2cqw] font-medium text-slate-600 text-[1.25cqw]">
              <div className="col-span-2 pr-[2cqw] leading-relaxed">
                {template.address}
                {template.gstNo && (
                  <div className="mt-[0.5cqw] font-semibold">GST NO: {template.gstNo}</div>
                )}
              </div>
              <div className="text-center">
                {template.phone && <div>{template.phone}</div>}
                {template.email && <div>{template.email}</div>}
              </div>
              <div className="text-right">
                {template.website && <div>{template.website}</div>}
              </div>
            </div>
            {template.bottomText && (
              <div className="text-[1.25cqw] text-slate-500 text-center mt-[2cqw]">
                {template.bottomText}
              </div>
            )}
          </div>
        )}
      </div>

      {showPrintButton && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-slate-600 hover:text-slate-800"
            onClick={handlePrint}
          >
            <Printer className="w-4 h-4" />
            Print Letterhead
          </Button>
        </div>
      )}
    </div>
  );
}
