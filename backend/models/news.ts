import mongoose, { Schema, model, models, Document, Types } from "mongoose";

import type { IAuthor } from "./author";

export interface INews extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  slug: string;
  coverImage: string;
  content: string;
  author: mongoose.Types.ObjectId | IAuthor;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  comments: mongoose.Types.ObjectId[];
  isSponsored: boolean;
  isPremium: boolean;
  scheduledAt: Date;
  status: string;
}

const NewsSchema = new Schema<INews>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    coverImage: { type: String },
    content: { type: String, required: true },
    isSponsored: { type: Boolean, default: false },
    isPremium: { type: Boolean, default: false },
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
  { timestamps: true }
);

NewsSchema.index({ status: 1, scheduledAt: 1 });
export default models.News || model<INews>("News", NewsSchema);
