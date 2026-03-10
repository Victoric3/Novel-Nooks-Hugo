import mongoose, { Schema, Model, Document } from "mongoose";

export interface ITransactionDocument extends Document {
  user: mongoose.Types.ObjectId;
  reference: string;
  amount: number;
  currency: string;
  status: "initialized" | "success" | "failed";
  pack: string;
  coins: number;
  metadata: object;
  raw: object;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransactionDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reference: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "NGN" },
    status: {
      type: String,
      enum: ["initialized", "success", "failed"],
      default: "initialized",
    },
    pack: { type: String },
    coins: { type: Number, default: 0 },
    metadata: { type: Object, default: {} },
    raw: { type: Object, default: {} },
  },
  { timestamps: true }
);

const Transaction: Model<ITransactionDocument> =
  mongoose.models.Transaction ||
  mongoose.model<ITransactionDocument>("Transaction", TransactionSchema);

export default Transaction;
