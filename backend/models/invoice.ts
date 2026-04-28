import mongoose, { Document, Model, Schema } from "mongoose";

export interface IInvoice extends Document {
  project: mongoose.Types.ObjectId;
  client: mongoose.Types.ObjectId;
  invoiceNumber: string;
  invoiceStatus: "Pending" | "Created";
  invoiceDate: Date;
  dueDate: Date;
  amount: number;
  totalCosting: number;
  advancePaid: number;
  gstPercent: number;
  totalAmount: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInvoiceModel extends Model<IInvoice> {}

const InvoiceSchema = new Schema<IInvoice, IInvoiceModel>(
  {
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    invoiceNumber: {
      type: String,
      unique: true,
      trim: true,
    },
    invoiceStatus: {
      type: String,
      enum: ["Pending", "Created"],
      default: "Pending",
    },
    invoiceDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    totalCosting: {
      type: Number,
      default: 0,
    },
    advancePaid: {
      type: Number,
      default: 0,
    },
    gstPercent: {
      type: Number,
      default: 18,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

// Auto-generate invoice number before save if not provided
InvoiceSchema.pre("save", async function (next) {
  if (!this.invoiceNumber) {
    const now = new Date();
    const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
    const count = await (this.constructor as IInvoiceModel).countDocuments();
    this.invoiceNumber = `INV-${yyyymm}-${String(count + 1).padStart(4, "0")}`;
  }
  // Auto-calculate totalAmount
  const gst = this.gstPercent ?? 18;
  this.totalAmount = Math.round(this.amount * (1 + gst / 100));
  next();
});

export default (mongoose.models.Invoice as IInvoiceModel) ||
  mongoose.model<IInvoice, IInvoiceModel>("Invoice", InvoiceSchema);
