import { Schema, model, models, Document } from "mongoose";

export interface LOGINL_LOGS_INTERFACE extends Document {
  email: string | null;
  ip: string;
  success: boolean;
  reason: string;
  date: Date;
}

export type LoginLogs = {
  email: string | null;
  ip: string;
  success: boolean;
  reason: string;
  date: Date;
};

const loginLogsSchema = new Schema<LOGINL_LOGS_INTERFACE>({
  email: { type: String },
  ip: { type: String },
  success: { type: Boolean, required: true },
  reason: { type: String, required: true },
  date: { type: Date, required: true },
});

export default models.LoginLogs ||
  model<LOGINL_LOGS_INTERFACE>("LoginLogs", loginLogsSchema);
