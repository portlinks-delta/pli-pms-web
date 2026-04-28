import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IWhatsappNotification extends Document {
  name: string;
  phoneNumber: string;
  email: string;
  role: string;
  triggers: string[];
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const WhatsappNotificationSchema = new Schema<IWhatsappNotification>(
  {
    name: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, required: true },
    triggers: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: "whatsapp_notifications",
  }
);

export default models.WhatsappNotification || model<IWhatsappNotification>("WhatsappNotification", WhatsappNotificationSchema);
