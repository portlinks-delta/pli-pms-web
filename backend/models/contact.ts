import { Schema, model, models, Document, Types } from "mongoose";

export interface IContact extends Document {
  name: string;
  phone: string;
  email: string;
  message: string;
}

const ContactSchema = new Schema<IContact>({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
});

export default models.Contact || model<IContact>("Contact", ContactSchema);
