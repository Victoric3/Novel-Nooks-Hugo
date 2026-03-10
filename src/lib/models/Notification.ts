import mongoose, { Schema, Model, Document } from "mongoose";

export interface INotificationDocument extends Document {
  recipient: mongoose.Types.ObjectId;
  title: string;
  body: string;
  type: "info" | "warning" | "error" | "success";
  data?: Map<string, unknown>;
  status: "sent" | "delivered" | "failed";
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: {
      type: String,
      enum: ["info", "warning", "error", "success"],
      default: "info",
    },
    data: { type: Map, of: Schema.Types.Mixed },
    status: {
      type: String,
      enum: ["sent", "delivered", "failed"],
      default: "sent",
    },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Notification: Model<INotificationDocument> =
  mongoose.models.Notification ||
  mongoose.model<INotificationDocument>("Notification", NotificationSchema);

export default Notification;
