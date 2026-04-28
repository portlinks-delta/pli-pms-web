import { Schema, model, models, Document, Types } from "mongoose";

export interface INewsletter extends Document {
  subject: string;
  content: string;
  status: "sent" | "draft";
  createdAt: Date;
  updatedAt: Date;
}

const NewsLetterSchema = new Schema<INewsletter>(
  {
    subject: { type: String, required: true },
    content: { type: String, required: true },
    status: { type: String, default: "draft" },
  },
  { timestamps: true }
);

export default models.Newsletter ||
  model<INewsletter>("Newsletter", NewsLetterSchema);
