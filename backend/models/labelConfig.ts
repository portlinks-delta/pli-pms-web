import mongoose, { Schema, model, models, Document } from "mongoose";

// Represents a single override for one nav item (parent or sub-item)
export interface INavItemOverride {
  itemId: string;
  subItemHref?: string;
  customName?: string;
  hidden?: boolean;
}

export interface ILabelConfig extends Document {
  userId: mongoose.Types.ObjectId; // Reference to the User who owns these settings
  overrides: INavItemOverride[];
  createdAt?: Date;
  updatedAt?: Date;
}

const NavItemOverrideSchema = new Schema<INavItemOverride>(
  {
    itemId: { type: String, required: true },
    subItemHref: { type: String, default: null },
    customName: { type: String, default: null },
    hidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const LabelConfigSchema = new Schema<ILabelConfig>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    overrides: { type: [NavItemOverrideSchema], default: [] },
  },
  {
    timestamps: true,
  }
);


export default models.LabelConfig || model<ILabelConfig>("LabelConfig", LabelConfigSchema);
