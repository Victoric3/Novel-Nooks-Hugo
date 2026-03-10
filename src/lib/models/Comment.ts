import mongoose, { Schema, Model, Document } from "mongoose";

export interface ICommentDocument extends Document {
  story: mongoose.Types.ObjectId;
  content: string;
  author: {
    _id: mongoose.Types.ObjectId;
    username: string;
    photo: string;
  };
  likes: mongoose.Types.ObjectId[];
  likeCount: number;
  parentComment: mongoose.Types.ObjectId | null;
  replies: mongoose.Types.ObjectId[];
  taggedReply: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<ICommentDocument>(
  {
    story: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Story",
    },
    content: {
      type: String,
      required: [true, "Please provide content"],
    },
    author: {
      _id: { type: Schema.Types.ObjectId, ref: "User", required: true },
      username: String,
      photo: String,
    },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    likeCount: { type: Number, default: 0 },
    parentComment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    replies: [{ type: Schema.Types.ObjectId, ref: "Comment" }],
    taggedReply: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Comment: Model<ICommentDocument> =
  mongoose.models.Comment ||
  mongoose.model<ICommentDocument>("Comment", CommentSchema);

export default Comment;
