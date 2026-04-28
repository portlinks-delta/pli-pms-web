"use client";

import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface InvoiceTemplate {
  // Company Info
  companyName: string;
  companyTagline: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  companyGstNo: string;
  companyPan: string;
  companyWebsite: string;

  // Bank Details
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  upiId: string;

  // Invoice Settings
  invoicePrefix: string;
  defaultDueDays: number;
  defaultGstPercent: number;
  defaultNotes: string;
  termsAndConditions: string;

  // Appearance
  accentColor: string;
  showLogo: boolean;
  showBankDetails: boolean;
  showQrCode: boolean;
  showSignature: boolean;
  signatureLabel: string;
  footerText: string;

  // Logo (base64 or URL)
  logoUrl: string;
}

export const DEFAULT_TEMPLATE: InvoiceTemplate = {
  companyName: "",
  companyTagline: "",
  companyEmail: "",
  companyPhone: "",
  companyAddress: "",
  companyGstNo: "",
  companyPan: "",
  companyWebsite: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  accountHolderName: "",
  upiId: "",
  invoicePrefix: "INV",
  defaultDueDays: 30,
  defaultGstPercent: 18,
  defaultNotes: "Thank you for your business!",
  termsAndConditions:
    "1. Payment is due within the mentioned due date.\n2. Late payments may incur additional charges.\n3. This is a computer-generated invoice.",
  accentColor: "#7c3aed",
  showLogo: true,
  showBankDetails: true,
  showQrCode: false,
  showSignature: true,
  signatureLabel: "Authorized Signatory",
  footerText: "Thank you for choosing us.",
  logoUrl: "",
};

// ─── Invoice Data (for real invoices) ────────────────────────────────────────

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  projectName: string;
  clientCompanyName: string;
  clientAddress?: string;
  clientGstNo?: string;
  clientEmail?: string;
  phase: string;
  amount: number;
  gstPercent: number;
  totalAmount: number;
  totalCosting?: number;
  advancePaid?: number;
  notes?: string;
}

// ─── Component Props ─────────────────────────────────────────────────────────

interface InvoicePreviewProps {
  template: InvoiceTemplate;
  /** If provided, uses real invoice data instead of sample placeholder data */
  invoiceData?: InvoiceData;
  /** Show a print button below the preview */
  showPrintButton?: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function InvoicePreview({
  template,
  invoiceData,
  showPrintButton = false,
}: InvoicePreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  // Determine values — use real data if provided, otherwise sample data
  const invoiceNumber = invoiceData
    ? invoiceData.invoiceNumber
    : `${template.invoicePrefix}-2024-0001`;
  const invoiceDate = invoiceData
    ? new Date(invoiceData.invoiceDate).toLocaleDateString("en-IN")
    : new Date().toLocaleDateString("en-IN");
  const dueDate = invoiceData
    ? new Date(invoiceData.dueDate).toLocaleDateString("en-IN")
    : new Date(
        Date.now() + template.defaultDueDays * 86400000
      ).toLocaleDateString("en-IN");
  const projectName = invoiceData
    ? invoiceData.projectName
    : "Sample Website Development";
  const clientCompanyName = invoiceData
    ? invoiceData.clientCompanyName
    : "Client Company Name";
  const clientAddress = invoiceData?.clientAddress || "Client Address, City";
  const clientGstNo = invoiceData?.clientGstNo || "XXXXXXXXXXXX";
  const phase = invoiceData?.phase || "Delivered";

  const amount = invoiceData ? invoiceData.amount : 50000;
  const gstPercent = invoiceData
    ? invoiceData.gstPercent
    : template.defaultGstPercent;
  const totalAmount = invoiceData
    ? invoiceData.totalAmount
    : Math.round(amount * (1 + gstPercent / 100));
  const gstAmount = totalAmount - amount;
  const notes = invoiceData?.notes || template.defaultNotes;

  const handlePrint = () => {
    if (!printRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    // Grab all current stylesheets and inline styles
    const stylesHtml = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((node) => node.outerHTML)
      .join('\\n');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice ${invoiceNumber}</title>
          ${stylesHtml}
          <style>
            *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; background: white !important; }
            @media print {
              body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; background: white !important; }
              @page { margin: 0; size: auto; }
              .avoid-page-break { page-break-inside: avoid; break-inside: avoid; }
            }
          </style>
        </head>
        <body class="bg-white">
          <div class="print-container w-full h-full bg-white">
            ${printRef.current.innerHTML}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    
    // Give time for external stylesheets to load before triggering print dialog
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 750);
  };

  return (
    <div className="space-y-3">
      <div
        ref={printRef}
        className="bg-white rounded-xl border shadow-lg overflow-hidden"
      >
        {/* Header */}
        <div
          className="px-8 py-6 flex items-center justify-between"
          style={{ backgroundColor: template.accentColor }}
        >
          <div className="text-white flex items-center gap-4">
            {template.showLogo && template.logoUrl && (
              <img
                src={template.logoUrl}
                alt="logo"
                className="h-14 w-14 rounded-full object-cover bg-white p-0.5 shadow-sm"
              />
            )}
            <div>
              <div className={`${template.showLogo && template.logoUrl ? "text-xl" : "text-2xl"} font-bold`}>
                {template.companyName || "Your Company Name"}
              </div>
              <div className="text-sm opacity-80 mt-0.5">
                {template.companyTagline || "Your tagline here"}
              </div>
            </div>
          </div>
          <div className="text-right text-white">
            <div className="text-3xl font-bold opacity-90">INVOICE</div>
            <div className="text-sm opacity-70 mt-1">#{invoiceNumber}</div>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-5 space-y-5 text-sm">
          {/* Company + Client Info */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                From
              </p>
              <p className="font-semibold text-slate-800">
                {template.companyName || "Your Company"}
              </p>
              {template.companyAddress && (
                <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">
                  {template.companyAddress}
                </p>
              )}
              {template.companyGstNo && (
                <p className="text-slate-500 text-xs mt-1">
                  GST: {template.companyGstNo}
                </p>
              )}
              {template.companyEmail && (
                <p className="text-slate-500 text-xs">
                  {template.companyEmail}
                </p>
              )}
              {template.companyPhone && (
                <p className="text-slate-500 text-xs">
                  {template.companyPhone}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs uppercase font-bold text-slate-400 mb-2">
                Bill To
              </p>
              <p className="font-semibold text-slate-800">
                {clientCompanyName}
              </p>
              <p className="text-slate-500 text-xs mt-0.5">{clientAddress}</p>
              <p className="text-slate-500 text-xs">GST: {clientGstNo}</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Invoice Date", val: invoiceDate },
              { label: "Due Date", val: dueDate },
              { label: "Phase", val: phase },
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-lg p-3 border">
                <p className="text-xs text-slate-400 uppercase font-semibold mb-0.5">
                  {item.label}
                </p>
                <p className="font-semibold text-slate-700 text-xs">
                  {item.val}
                </p>
              </div>
            ))}
          </div>

          {/* Items Table */}
          <div className="border rounded-lg overflow-hidden">
            <div
              className="grid grid-cols-4 gap-2 px-4 py-2 text-xs font-bold uppercase text-white"
              style={{ backgroundColor: template.accentColor }}
            >
              <span className="col-span-2">Description</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="grid grid-cols-4 gap-2 px-4 py-3 text-xs border-b">
              <span className="col-span-2 text-slate-700">
                Project: {projectName}
              </span>
              <span className="text-right text-slate-600">
                ₹{amount.toLocaleString("en-IN")}
              </span>
              <span className="text-right text-slate-700 font-semibold">
                ₹{amount.toLocaleString("en-IN")}
              </span>
            </div>

            {invoiceData?.totalCosting && invoiceData?.totalCosting > 0 && (
              <div className="grid grid-cols-4 gap-2 px-4 py-2 text-[10px] border-b bg-slate-50/50 text-slate-500 italic">
                <span className="col-span-2 pl-4">Total Project Costing</span>
                <span className="text-right"></span>
                <span className="text-right">₹{invoiceData.totalCosting.toLocaleString("en-IN")}</span>
              </div>
            )}

            {invoiceData?.advancePaid && invoiceData?.advancePaid > 0 && (
              <div className="grid grid-cols-4 gap-2 px-4 py-2 text-[10px] border-b bg-slate-50/50 text-slate-500 italic">
                <span className="col-span-2 pl-4">Less: Advance Payment Paid</span>
                <span className="text-right"></span>
                <span className="text-right">- ₹{invoiceData.advancePaid.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="px-4 py-2 text-xs text-right space-y-1">
              <div className="flex justify-end gap-12 text-slate-500">
                <span>Subtotal</span>
                <span>₹{amount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-end gap-12 text-slate-500">
                <span>GST ({gstPercent}%)</span>
                <span>₹{gstAmount.toLocaleString("en-IN")}</span>
              </div>
              <div
                className="flex justify-end gap-12 font-bold text-sm pt-1 border-t"
                style={{ color: template.accentColor }}
              >
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Bank Details */}
          {template.showBankDetails && (
            <div className="bg-slate-50 border rounded-lg p-4">
              <p className="text-xs font-bold uppercase text-slate-400 mb-2">
                Bank Details
              </p>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {template.bankName && (
                  <p>
                    <span className="text-slate-400">Bank:</span>{" "}
                    <span className="text-slate-700 font-medium">
                      {template.bankName}
                    </span>
                  </p>
                )}
                {template.accountHolderName && (
                  <p>
                    <span className="text-slate-400">Name:</span>{" "}
                    <span className="text-slate-700 font-medium">
                      {template.accountHolderName}
                    </span>
                  </p>
                )}
                {template.accountNumber && (
                  <p>
                    <span className="text-slate-400">A/C:</span>{" "}
                    <span className="text-slate-700 font-medium font-mono">
                      {template.accountNumber}
                    </span>
                  </p>
                )}
                {template.ifscCode && (
                  <p>
                    <span className="text-slate-400">IFSC:</span>{" "}
                    <span className="text-slate-700 font-medium font-mono">
                      {template.ifscCode}
                    </span>
                  </p>
                )}
                {template.upiId && (
                  <p>
                    <span className="text-slate-400">UPI:</span>{" "}
                    <span className="text-slate-700 font-medium">
                      {template.upiId}
                    </span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {notes && (
            <p className="text-xs text-slate-500 italic">{notes}</p>
          )}

          {/* Terms & Conditions */}
          {template.termsAndConditions && (
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 mb-1">
                Terms & Conditions
              </p>
              <p className="text-xs text-slate-500 whitespace-pre-line">
                {template.termsAndConditions}
              </p>
            </div>
          )}

          {/* Signature */}
          {template.showSignature && (
            <div className="flex justify-end">
              <div className="text-center border-t pt-2 w-40">
                <p className="text-xs text-slate-400">
                  {template.signatureLabel}
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          {template.footerText && (
            <div
              className="text-center text-xs py-2 border-t"
              style={{ color: template.accentColor }}
            >
              {template.footerText}
            </div>
          )}
        </div>
      </div>

      {/* Print Button */}
      {showPrintButton && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-slate-600 hover:text-slate-800"
            onClick={handlePrint}
          >
            <Printer className="w-4 h-4" />
            Print Invoice
          </Button>
        </div>
      )}
    </div>
  );
}
