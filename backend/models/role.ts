import mongoose, { Document, Model, Schema } from "mongoose";

export interface IRole extends Document {
  roleName: string;
  roleDescription?: string;
  permissions: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRoleModel extends Model<IRole> {}

const RoleSchema = new Schema<IRole, IRoleModel>(
  {
    roleName: {
      type: String,
      required: [true, "Role Name is required"],
      trim: true,
      unique: true,
    },
    roleDescription: {
      type: String,
      trim: true,
    },
    permissions: [
      {
        type: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Role || mongoose.model("Role", RoleSchema);
