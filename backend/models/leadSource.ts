import mongoose, { Document, Model, Schema } from "mongoose";
export interface ILeadSource extends Document {
  sourceName: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ILeadSourceModel = Model<ILeadSource>;

const LeadSourceSchema = new Schema<ILeadSource, ILeadSourceModel>(
  {
    sourceName: {
      type: String,
      required: [true, "Source Name is required"],
      trim: true,
      unique: true, // Source names should be unique
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export default (mongoose.models.LeadSource as ILeadSourceModel) ||
  mongoose.model<ILeadSource, ILeadSourceModel>("LeadSource", LeadSourceSchema);
