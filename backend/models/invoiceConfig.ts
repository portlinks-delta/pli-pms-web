import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IInvoiceConfig extends Document {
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

  createdAt?: Date;
  updatedAt?: Date;
}

const InvoiceConfigSchema = new Schema<IInvoiceConfig>(
  {
    // Company Info
    companyName: { type: String, default: "" },
    companyTagline: { type: String, default: "" },
    companyEmail: { type: String, default: "" },
    companyPhone: { type: String, default: "" },
    companyAddress: { type: String, default: "" },
    companyGstNo: { type: String, default: "" },
    companyPan: { type: String, default: "" },
    companyWebsite: { type: String, default: "" },

    // Bank Details
    bankName: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    ifscCode: { type: String, default: "" },
    accountHolderName: { type: String, default: "" },
    upiId: { type: String, default: "" },

    // Invoice Settings
    invoicePrefix: { type: String, default: "INV" },
    defaultDueDays: { type: Number, default: 30 },
    defaultGstPercent: { type: Number, default: 18 },
    defaultNotes: { type: String, default: "Thank you for your business!" },
    termsAndConditions: {
      type: String,
      default:
        "1. Payment is due within the mentioned due date.\n2. Late payments may incur additional charges.\n3. This is a computer-generated invoice.",
    },

    // Appearance
    accentColor: { type: String, default: "#7c3aed" },
    showLogo: { type: Boolean, default: true },
    showBankDetails: { type: Boolean, default: true },
    showQrCode: { type: Boolean, default: false },
    showSignature: { type: Boolean, default: true },
    signatureLabel: { type: String, default: "Authorized Signatory" },
    footerText: { type: String, default: "Thank you for choosing us." },

    // Logo
    logoUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export default models.InvoiceConfig ||
  model<IInvoiceConfig>("InvoiceConfig", InvoiceConfigSchema);
