import { Schema, model, models, Document } from "mongoose";

export interface TAGS extends Document {
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

const TagsSchema = new Schema<TAGS>(
  {
    title: { type: String, unique: true },
  },
  {
    timestamps: true,
  }
);

const TagsModel = (models?.TAGS as any) || model<TAGS>("TAGS", TagsSchema);

export default TagsModel;
