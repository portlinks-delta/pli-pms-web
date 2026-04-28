import mongoose, { Document, Model, Schema } from "mongoose";

export interface IQuotation extends Document {
  lead: mongoose.Types.ObjectId;
  client: mongoose.Types.ObjectId;
  productReference: string;
  quotationDate: Date;
  clientInfo: string;
  requirement: string;
  projectScopeDescription: string;
  commercial: number;
  timeline: string;
  paymentTerms: string;
  otherTerms: string;
  letterhead: "Yes" | "No";
  letterheadRef?: mongoose.Types.ObjectId | any;
  sentVia: "WhatsApp" | "Email";
  quotationStatus: "Sent" | "Follow-up" | "Approved" | "Converted" | "Cancelled";
  followupNotification: boolean;
  followUps: Array<{
    followup_Date: Date;
    remarks: string;
    outcome: "Converted" | "Cancelled" | "Pending";
    nextFollowUpDate?: Date;
  }>;
  cancelReason: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuotationModel extends Model<IQuotation> {
  getDropdownOptions(): any;
}

const QuotationSchema = new Schema<IQuotation, IQuotationModel>(
  {
    lead: {
      type: Schema.Types.ObjectId,
      ref: "Lead",
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    productReference: {
      type: String,
    },
    quotationDate: {
      type: Date,
      default: Date.now,
    },
    clientInfo: {
      type: String,
      trim: true,
    },
    requirement: {
      type: String,
    },
    projectScopeDescription: {
      type: String,
    },
    commercial: {
      type: Number,
      required: true,
    },
    timeline: {
      type: String,
    },
    paymentTerms: {
      type: String,
    },
    otherTerms: {
      type: String,
    },
    letterhead: {
      type: String,
      enum: ["Yes", "No"],
      default: "No",
    },
    letterheadRef: {
      type: Schema.Types.ObjectId,
      ref: "LetterheadConfig",
    },
    sentVia: {
      type: String,
      enum: ["WhatsApp", "Email"],
      default: "Email",
    },
    quotationStatus: {
      type: String,
      enum: ["Sent", "Follow-up", "Approved", "Converted", "Cancelled"],
      default: "Sent",
    },
    followupNotification: {
      type: Boolean,
      default: true,
    },

    followUps: [
      {
        followup_Date: { type: Date, default: Date.now },
        remarks: { type: String, trim: true },
        outcome: {
          type: String,
          enum: ["Converted", "Cancelled", "Pending"],
          default: "Pending",
        },
        nextFollowUpDate: { type: Date },
      },
    ],
    cancelReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

QuotationSchema.pre("save", function (next) {
  if (this.followUps && this.followUps.length >= 1) {
    if (this.quotationStatus === "Sent") {
      this.quotationStatus = "Follow-up";
    }
  }
  next();
});

export default (mongoose.models.Quotation as IQuotationModel) ||
  mongoose.model<IQuotation, IQuotationModel>("Quotation", QuotationSchema);
