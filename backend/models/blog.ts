import mongoose, { Schema, model, models, Document, Types } from "mongoose";
import { IAuthor } from "./author";
import { blogSchema } from "@/lib/validation/blog.schema";

export interface IBlog extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  coverImage: string;
  content: string;
  author: mongoose.Types.ObjectId | IAuthor;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  comments: mongoose.Types.ObjectId[];
  scheduledAt: Date;
  status: string;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    coverImage: { type: String },
    content: { type: String, required: true },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      required: true,
    },
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],
    status: { type: String, default: "draft" },
    scheduledAt: { type: Date, index: true },
    tags: [{ type: String }],
  },
  { timestamps: true },
);
// index for  cronjobs
BlogSchema.index({ status: 1, scheduledAt: 1 });
export default models.Blog || model<IBlog>("Blog", BlogSchema);
