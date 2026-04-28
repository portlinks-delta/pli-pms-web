import mongoose, { Schema, model, models, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  password: string;
  phone?: string;
  tryCount: number;
  blockedUntil: Date | null;
  name?: string;
  attemptedIp?: string;
  role: mongoose.Types.ObjectId;
  refreshToken?: string;
  refreshTokenExpiresAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    password: { type: String, required: true },
    tryCount: { type: Number, default: 0 },
    blockedUntil: { type: Date, default: null },
    name: { type: String, trim: true },
    attemptedIp: String,
    refreshToken: { type: String, default: null },
    role: { type: Schema.Types.ObjectId, ref: "Role", required: true },
    refreshTokenExpiresAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "users",
  },
);

UserSchema.index({ refreshToken: 1 });

export default models.User || model<IUser>("User", UserSchema);