import { Schema, model, models, Document, Types } from "mongoose";

export interface IIP extends Document {
  ip: Types.ObjectId | string;
  tryCount: number;
  blockedUntil?: Date | null;
}

const IpAttemptSchema = new Schema<IIP>({
  ip: String,
  tryCount: { type: Number, default: 0 },
  blockedUntil: { type: Date, default: null },
});

export default models.IP || model<IIP>("IP", IpAttemptSchema);
