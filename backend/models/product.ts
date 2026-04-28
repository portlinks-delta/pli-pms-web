import mongoose, { Document, Model, Schema } from "mongoose";

export interface IProduct extends Document {
  productId: string;
  type: string;
  subType: string;
  subSubType: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductModel extends Model<IProduct> { }

const ProductSchema = new Schema<IProduct, IProductModel>(
  {
    productId: {
      type: String,
      unique: true,
    },

    type: {
      type: String,
    },

    subType: {
      type: String,
      default: "",
    },

    subSubType: {
      type: String,
      default: "",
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

// Compound Unique Index
ProductSchema.index({ type: 1, subType: 1, subSubType: 1 }, { unique: true });

export default (mongoose.models.Product as IProductModel) ||
  mongoose.model<IProduct, IProductModel>("Product", ProductSchema);
