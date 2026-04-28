import mongoose, { Document, Model, Schema } from "mongoose";

export interface ILocation extends Document {
  locationName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LocationSchema = new Schema<ILocation>(
  {
    locationName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default (mongoose.models.Location as Model<ILocation>) ||
  mongoose.model<ILocation>("Location", LocationSchema);
