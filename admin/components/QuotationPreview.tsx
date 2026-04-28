"use client";

import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Printer, Loader2, FileText } from "lucide-react";
import { usePdfRenderer } from "@/lib/hooks/usePdfRenderer";
import DOMPurify from "isomorphic-dompurify";

/**
 * Resolves letterhead background and loading state.
 */
function useLetterheadBg(template?: LetterheadTemplate) {
  const isPdf = template?.letterheadFileType === "pdf" && !!template?.letterheadImageUrl;

  const pdfUrl = isPdf
    ? template!.letterheadImageUrl!.startsWith("data:")
      ? template!.letterheadImageUrl!
      : `/api/upload/${template!.letterheadImageUrl}`
    : null;

  const { dataUrl: pdfImage, isLoading: isPdfLoading, error: pdfError } = usePdfRenderer(pdfUrl);

  if (!template?.letterheadImageUrl) return { url: null, isLoading: false, error: null };

  if (isPdf) {
    return { url: pdfImage, isLoading: isPdfLoading, error: pdfError };
  }

  const imageUrl = template.letterheadImageUrl.startsWith("data:")
    ? template.letterheadImageUrl
    : `/api/upload/${template.letterheadImageUrl}`;

  return { url: imageUrl, isLoading: false, error: null };
}

export interface LetterheadTemplate {
  logoUrl?: string;
  brandName?: string;
  tagline?: string;
  gstNo?: string;
  address?: string;
  phone?: string;
  website?: string;
  email?: string;
  bottomText?: string;
  themeColor?: string;
  showWatermark?: boolean;
  letterheadImageUrl?: string;
  letterheadFileType?: "image" | "pdf";
}

export interface QuotationData {
  _id: string;
  quotationDate: string;
  clientCompanyName: string;
  productReference?: string;
  project?: string;
  requirement?: string;
  projectScopeDescription?: string;
  commercial: number;
  timeline?: string;
  paymentTerms?: string;
  otherTerms?: string;
}

interface QuotationPreviewProps {
  template?: LetterheadTemplate;
  quotationData: QuotationData;
  showPrintButton?: boolean;
}

export default function QuotationPreview({
  template,
  quotationData,
  showPrintButton = false,
}: QuotationPreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const { url: backgroundUrl, isLoading, error: renderError } = useLetterheadBg(template);

  const themeColor = template?.themeColor || "#000000";

  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    // Extract all styles for print directly from DOM to ensure Tailwind renders
    let cssText = "";
    try {
      for (let i = 0; i < document.styleSheets.length; i++) {
        let sheet = document.styleSheets[i];
        try {
          let rules = sheet.cssRules || sheet.rules;
          if (rules) {
            for (let j = 0; j < rules.length; j++) {
              cssText += rules[j].cssText + "\n";
            }
          }
        } catch (e) {
          console.warn("Could not read stylesheet", e);
        }
      }
    } catch (e) {
      console.warn("Could not iterate stylesheets", e);
    }

    const stylesHtml = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((node) => node.outerHTML)
      .join('\n');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <base href="${window.location.origin}" />
          <title>Quotation ${quotationData._id.slice(-6).toUpperCase()}</title>
          ${stylesHtml}
          <style>
            ${cssText}
            *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
            html, body { width: 100%; height: 100%; margin: 0; padding: 0; }
            body { font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; line-height: 1.5; background: white !important; margin: 0; overflow-x: hidden; }
            .print-wrapper { position: relative; width: 100%; min-height: 297mm; background: white; z-index: 10; }
            
            @media screen {
              body { padding: 2rem; background: #e2e8f0 !important; }
              .print-wrapper { margin: 0 auto; max-width: 210mm; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); border-radius: 8px; overflow: hidden; }
            }
            @media print {
              body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; background: white !important; padding: 0; }
              @page { margin: 0; size: A4 portrait; }
              .print-wrapper { box-shadow: none; margin: 0; border-radius: 0; }
              .avoid-page-break { page-break-inside: avoid; break-inside: avoid; }
            }
          </style>
        </head>
        <body class="bg-white">
          <div class="print-wrapper">
            ${printRef.current.innerHTML}
          </div>
          <script>
            window.onload = () => {
              setTimeout(() => {
                window.print();
              }, 600);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div className="space-y-3 relative">
      <div
        ref={printRef}
        className="bg-white rounded-xl border shadow-lg overflow-hidden relative"
        style={{ minHeight: "297mm", paddingBottom: "60px" }}
      >
        {template?.showWatermark && template.logoUrl && !template.letterheadImageUrl && (
          <div
            className="absolute inset-0 pointer-events-none flex auto flex-col items-center justify-center opacity-5"
            style={{ zIndex: 0 }}
          >
            <img src={template.logoUrl} alt="watermark" className="w-[80%] max-w-[500px]" />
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
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin opacity-50" />
            <p className="text-sm font-bold text-slate-400 mt-4 tracking-tight">Rendering PDF Letterhead...</p>
          </div>
        )}

        {renderError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-red-50/50">
            <FileText className="w-16 h-16 text-red-200" />
            <p className="text-sm font-bold text-red-500 mt-4">Failed to load letterhead PDF</p>
          </div>
        )}

        {/* Letterhead Header */}
        {!template?.letterheadImageUrl && (
          <div
            className="px-8 py-6 flex items-center justify-between border-b-4"
            style={{ borderColor: themeColor, zIndex: 1, position: "relative" }}
          >
            <div className="flex items-center gap-4">
              {template?.logoUrl && (
                <img
                  src={template.logoUrl}
                  alt="logo"
                  className="h-16 w-16 object-contain"
                />
              )}
              <div>
                <h1 className="text-2xl font-black tracking-tight" style={{ color: themeColor }}>
                  {template?.brandName || "Company Name"}
                </h1>
                {template?.tagline && (
                  <p className="text-sm font-medium text-slate-500 mt-0.5">
                    {template.tagline}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 space-y-0.5 max-w-[250px]">
              {template?.phone && <p>{template.phone}</p>}
              {template?.email && <p>{template.email}</p>}
              {template?.website && <p>{template.website}</p>}
              {template?.address && <p>{template.address}</p>}
              {template?.gstNo && <p className="font-semibold text-slate-800 mt-1">GST: {template.gstNo}</p>}
            </div>
          </div>
        )}

        {/* Quotation Body */}
        <div className={`px-10 space-y-8 ${template?.letterheadImageUrl ? "pt-48 pb-36" : "py-8"}`} style={{ zIndex: 1, position: "relative" }}>

          {/* Title & Meta */}
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-slate-800">Quotation</h2>
              <div className="text-sm font-medium text-slate-500">
                Ref: QT-{quotationData._id.slice(-6).toUpperCase()}
              </div>
            </div>
            <div className="text-right space-y-1 text-sm bg-slate-50 p-4 rounded-lg border">
              <p className="text-slate-500 font-semibold uppercase text-xs">Date</p>
              <p className="font-medium text-slate-800">
                {new Date(quotationData.quotationDate).toLocaleDateString("en-IN", {
                  year: "numeric", month: "long", day: "numeric"
                })}
              </p>
            </div>
          </div>

          {/* Client Info */}
          <div>
            <h3 className="text-xs uppercase font-bold text-slate-400 mb-2 tracking-wider">Prepared For</h3>
            <p className="text-lg font-bold text-slate-800">{quotationData.clientCompanyName}</p>
          </div>

          {/* Project Details */}
          <div className="border-t border-b py-6 grid grid-cols-2 gap-8">
            {quotationData.productReference && (
              <div>
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-1">Product Reference</h4>
                <p className="text-sm font-semibold text-slate-700">{quotationData.productReference}</p>
              </div>
            )}
            {quotationData.project && (
              <div>
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-1">Project</h4>
                <p className="text-sm font-semibold text-slate-700">{quotationData.project}</p>
              </div>
            )}
            {quotationData.timeline && (
              <div>
                <h4 className="text-xs uppercase font-bold text-slate-400 mb-1">Estimated Timeline</h4>
                <p className="text-sm font-semibold text-slate-700">{quotationData.timeline}</p>
              </div>
            )}
          </div>

          {/* Scope and Requirements */}
          {(quotationData.requirement || quotationData.projectScopeDescription) && (
            <div className="space-y-6">
              {quotationData.requirement && (
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }}></span>
                    Requirement / Use Case
                  </h4>
                  <div 
                    className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed bg-slate-50 p-4 rounded-md border border-slate-100 quill-content"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(quotationData.requirement) }}
                  />
                </div>
              )}
              {quotationData.projectScopeDescription && (
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }}></span>
                    Project Scope
                  </h4>
                  <div 
                    className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed bg-slate-50 p-4 rounded-md border border-slate-100 quill-content"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(quotationData.projectScopeDescription) }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Commercials */}
          <div className="mt-8 pt-6 border-t-2 border-dashed">
            <h3 className="text-xl font-bold mb-4" style={{ color: themeColor }}>Commercial Proposal</h3>
            <div className="bg-linear-to-r from-slate-50 to-white border rounded-xl overflow-hidden shadow-sm">
              <div className="flex justify-between items-center p-6 border-b">
                <span className="font-semibold text-slate-700">Total Investment (Excl. Tax)</span>
                <span className="text-3xl font-black tracking-tight" style={{ color: themeColor }}>
                  ₹ {quotationData.commercial.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </span>
              </div>

              {(quotationData.paymentTerms || quotationData.otherTerms) && (
                <div className="p-6 bg-slate-50/50 space-y-4">
                  {quotationData.paymentTerms && (
                    <div>
                      <h4 className="text-xs uppercase font-bold text-slate-500 mb-1">Payment Terms</h4>
                      <p className="text-sm font-medium text-slate-700">{quotationData.paymentTerms}</p>
                    </div>
                  )}
                  {quotationData.otherTerms && (
                    <div>
                      <h4 className="text-xs uppercase font-bold text-slate-500 mb-1">Other Terms</h4>
                      <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap">{quotationData.otherTerms}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="pt-12 pb-8">
            <div className="w-48 pt-4 border-t-2 border-slate-200 text-center text-sm font-semibold text-slate-500">
              Authorized Signatory
            </div>
          </div>
        </div>

        {/* Letterhead Footer */}
        {template?.bottomText && !template?.letterheadImageUrl && (
          <div
            className="absolute bottom-0 left-0 right-0 p-4 text-center text-xs font-semibold tracking-wide"
            style={{ backgroundColor: themeColor, color: "#ffffff", zIndex: 1 }}
          >
            {template.bottomText}
          </div>
        )}
      </div>

      {showPrintButton && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-slate-600 hover:text-slate-800 shadow-sm"
            onClick={handlePrint}
          >
            <Printer className="w-4 h-4" />
            Print Quotation
          </Button>
        </div>
      )}
    </div>
  );
}
