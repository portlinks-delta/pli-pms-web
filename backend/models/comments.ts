import mongoose, { Schema } from "mongoose";
import { IUser } from "./user";

export interface IComment extends Document {
  comment: string;
  userId: mongoose.Types.ObjectId | IUser;
  targetId: mongoose.Types.ObjectId;
  targetType: "News" | "Blog";
}

const CommentSchema = new Schema<IComment>(
  {
    comment: { type: String, required: true },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "targetType",
    },

    targetType: {
      type: String,
      required: true,
      enum: ["News", "Blog"],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Comment ||
  mongoose.model<IComment>("Comment", CommentSchema);
