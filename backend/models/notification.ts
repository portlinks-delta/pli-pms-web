import mongoose, { Schema, Document, Model } from "mongoose";

export interface IContact {
  name: string;
  phoneNumber?: string;
  email?: string;
}

export interface INotificationConfig extends Document {
  triggerKey: string;
  triggerName: string;
  enableWhatsapp: boolean;
  enableEmail: boolean;
  contacts: IContact[];
  isActive: boolean;
  lastTriggeredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>({
  name: { type: String, required: true, trim: true },
  phoneNumber: { type: String, trim: true, default: "" },
  email: { type: String, trim: true, default: "" },
});

const NotificationConfigSchema = new Schema<INotificationConfig>(
  {
    triggerKey: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "project_cost",
        "lead_followup",
        "deadline_reminder",
        "external_service",
        "quotation_followup",
      ],
    },
    triggerName: { type: String, required: true },
    enableWhatsapp: { type: Boolean, default: false },
    enableEmail: { type: Boolean, default: false },
    contacts: { type: [ContactSchema], default: [] },
    isActive: { type: Boolean, default: true },
    lastTriggeredAt: { type: Date },
  },
  { timestamps: true }
);

const Notification: Model<INotificationConfig> =
  mongoose.models.notification ||
  mongoose.model<INotificationConfig>("notification", NotificationConfigSchema);

export default Notification;