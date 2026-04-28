import mongoose, { Document, Model, Schema } from "mongoose";
export interface ILead extends Document {
  sourceReference: string;
  productReference?: string;
  clientReference: mongoose.Types.ObjectId;
  assignedTo?: string;
  referenceName?: string;
  referenceNumber?: string;
  inquiryDate: Date;
  notes: string;
  leadStatus: "New" | "In Progress" | "Converted" | "Cancelled";
  leadStatusDateTime: Date;
  cancelReason: string;
  followUps: Array<{
    followup_Date: Date;
    remarks: string;
    outcome: string;
    nextFollowUpDate?: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILeadModel extends Model<ILead> {
  getLeadStatuses(): string[];
}

const LeadSchema = new Schema<ILead, ILeadModel>(
  {
    sourceReference: {
      type: String,
      required: true,
    },
    productReference: {
      type: String,
    },
    assignedTo: {
      type: String,
    },
    referenceName: {
      type: String,
    },
    referenceNumber: {
      type: String,
    },
    clientReference: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    inquiryDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
    },
    leadStatus: {
      type: String,
      enum: ["New", "In Progress", "Converted", "Cancelled"],
      default: "New",
    },
    leadStatusDateTime: {
      type: Date,
      default: Date.now,
    },
    cancelReason: {
      type: String,
    },
    followUps: [
      {
        followup_Date: { type: Date, default: Date.now },
        remarks: { type: String, required: true },
        outcome: { type: String, default: "Pending" },
        nextFollowUpDate: { type: Date },
      },
    ],
  },
  {
    timestamps: true,
  },
);

LeadSchema.pre("save", function (next) {
  if (this.followUps && this.followUps.length >= 1) {
    if (this.leadStatus === "New") {
      this.leadStatus = "In Progress";
      this.leadStatusDateTime = new Date();
    }
  }
  next();
});

export default (mongoose.models.Lead as ILeadModel) ||
  mongoose.model<ILead, ILeadModel>("Lead", LeadSchema);
