import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAuthor extends Document {
  _id: Types.ObjectId;
  authorUsername: string;
  name: string;
  about: string;
  image: string;
}

const AuthorSchema = new Schema<IAuthor>(
  {
    authorUsername: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    about: { type: String },
    image: { type: String },
  },
  { timestamps: true }
);

const AuthorModel =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", AuthorSchema);

export default AuthorModel;
