import mongoose, { Schema, model, models, Document, Types } from "mongoose";
import { IUser } from "./user";
import { INews } from "./news";

export interface INotes extends Document {
  _id: Types.ObjectId;
  note: string;
  user: mongoose.Types.ObjectId | IUser;
  createdAt: Date;
  updatedAt: Date;
  news: mongoose.Types.ObjectId | INews;
}

const NotesSchema = new Schema<INotes>(
  {
    note: { type: String, required: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    news: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "News",
      required: true,
    },
  },
  { timestamps: true },
);

export default models.Notes || model<INotes>("Notes", NotesSchema);
