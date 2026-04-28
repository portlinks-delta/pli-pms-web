import { Schema, model, models, Document } from "mongoose";

export interface IAds extends Document {
  text: string;
  description?: string;
  images?: string[];
  cta: string;
  ctaUrl: string;
  targetPage: string[];
  placement: "sidebar" | "inBetween" | "header" | "footer" | "popup";
  isActive: boolean;
  scheduledFor: Date | null;
  expiresAt: Date | null;
  isPopup: boolean;
  popupTrigger: "onLoad" | "onRefresh" | null;
  popupDelay: number | null;
  popupFrequency: number | null;
  priority: number;
  displayDuration: number | null;
  createdAt: Date;
  updatedAt: Date;
  clicks: number;
  views: number;
}

const AdsSchema = new Schema<IAds>(
  {
    text: { type: String, required: true },
    description: String,
    images: [{ type: String }],
    cta: { type: String, required: true },
    ctaUrl: { type: String, required: true },

    targetPage: [{ type: String, required: true }],
    placement: {
      type: String,
      enum: ["sidebar", "inBetween", "header", "footer", "popup"],
      required: true,
    },
    isActive: { type: Boolean, default: true },

    scheduledFor: { type: Date, default: null },
    expiresAt: { type: Date, default: null },

    popupTrigger: {
      type: String,
      enum: ["onLoad", "onRefresh", "timeBased", null],
      default: null,
    },
    isPopup: { type: Boolean, default: false },
    popupDelay: { type: Number, default: null },
    popupFrequency: { type: Number, default: null },

    priority: { type: Number, default: 1 },
    displayDuration: { type: Number, default: 5000 }, // default 5s per slide

    clicks: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default models.Ads || model<IAds>("Ads", AdsSchema);
