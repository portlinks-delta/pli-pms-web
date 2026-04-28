import mongoose, { Document, Model, Schema } from "mongoose";

export interface IClient extends Document {
  companyName: string;
  gstNo?: string; // Changed from companyNo to match your form
  clientName?: string;
  contactNumber?: string;
  email?: string;
  location?: string;
  product?: string;
  leadSource?: string;
  inquiryDate?: Date;
  clientNotes?: string;
  generalNotes?: string;
  isActive: boolean;
}

const ClientSchema = new Schema<IClient>(
  {
    companyName: { type: String, required: true, trim: true, unique: true },
    gstNo: { type: String, trim: true }, // Matches frontend 'gstNo'
    clientName: { type: String, trim: true },
    contactNumber: { type: String, trim: true },
    email: { type: String, trim: true },
    location: { type: String, trim: true },
    product: { type: String, trim: true },
    leadSource: { type: String, trim: true },
    inquiryDate: { type: Date },
    clientNotes: { type: String, trim: true },
    generalNotes: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Client || mongoose.model("Client", ClientSchema);
