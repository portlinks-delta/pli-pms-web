import mongoose, { Schema, model, models, Document } from "mongoose";

export interface ILetterheadConfig extends Document {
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
  createdAt?: Date;
  updatedAt?: Date;
}

const LetterheadConfigSchema = new Schema<ILetterheadConfig>(
  {
    name: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
    logoUrl: { type: String, default: "" },
    brandName: { type: String, default: "" },
    tagline: { type: String, default: "" },
    gstNo: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    website: { type: String, default: "" },
    email: { type: String, default: "" },
    bottomText: { type: String, default: "" },
    themeColor: { type: String, default: "#000000" },
    showWatermark: { type: Boolean, default: false },
    letterheadImageUrl: { type: String, default: "" },
    letterheadFileType: { type: String, enum: ["image", "pdf"], default: "image" },
  },
  { timestamps: true }
);

// Middleware to ensure only one item is marked as default
LetterheadConfigSchema.pre("save", async function (next) {
  if (this.isDefault) {
    await mongoose.models.LetterheadConfig?.updateMany(
      { _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

export default models.LetterheadConfig ||
  model<ILetterheadConfig>("LetterheadConfig", LetterheadConfigSchema);
