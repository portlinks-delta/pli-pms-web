import mongoose, { Document, Model, Schema } from "mongoose";

export interface ITicket extends Document {
  ticketNumber: string;
  projectId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  raisedBy: string;
  assignedTo: string;
  clientReference: mongoose.Types.ObjectId;
  priority: "Low" | "Medium" | "High";
  raisedDateTime: Date;
  status: "Open" | "InProgress" | "Closed";
  actionTakenDateTime: Date;
  cancelReason: string;
  _originalStatus?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITicketModel extends Model<ITicket> {
  getTicketOptions(): any;
}

const TicketSchema = new Schema<ITicket, ITicketModel>(
  {
    ticketNumber: { type: String, unique: true },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: String,
    raisedBy: String,
    assignedTo: String,
    clientReference: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    raisedDateTime: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["Open", "InProgress", "Closed"],
      default: "Open",
    },
    actionTakenDateTime: Date,
    cancelReason: String,
  },
  { timestamps: true },
);

export default (mongoose.models.Ticket as ITicketModel) ||
  mongoose.model<ITicket, ITicketModel>("Ticket", TicketSchema);
