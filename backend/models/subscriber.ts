import mongoose, { Document, Schema } from "mongoose";
import { IAuthor } from "./author";

export interface ISubscriber extends Document {
  email: string;
  name: string;
  phone: string;
  status: string;
  createdAt: Date;
  authorInterst: mongoose.Types.ObjectId | IAuthor;
  interests: string[];
}

const subscriberSchema = new Schema<ISubscriber>(
  {
    email: { type: String, unique: true },
    name: String,
    phone: String,
    status: { type: String, default: "subscribed" },
    createdAt: { type: Date, default: Date.now },
    authorInterst: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      default: null,
    },
    interests: [{ type: String }],
  },
  { timestamps: true }
);

const SubscriberModel =
  mongoose.models.Subscriber ||
  mongoose.model<ISubscriber>("Subscriber", subscriberSchema);

export default SubscriberModel;
