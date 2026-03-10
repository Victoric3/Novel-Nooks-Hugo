import mongoose, { Schema, Model, Document } from "mongoose";
import slugify from "slugify";

export interface IStoryDocument extends Document {
  author: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  content: string[];
  contentTitles: string[];
  contentCount: number;
  tags: string[];
  labels: string[];
  summary: string;
  image: string;
  readTime: number[];
  likes: mongoose.Types.ObjectId[];
  likeCount: number;
  comments: mongoose.Types.ObjectId[];
  commentCount: number;
  ratings: { user: mongoose.Types.ObjectId; rating: number }[];
  averageRating: number;
  ratingCount: number;
  free: boolean;
  prizePerChapter: number;
  completed: boolean;
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  makeSlug(): string;
}

const StorySchema = new Schema<IStoryDocument>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    slug: String,
    title: {
      type: String,
      required: [true, "Please provide a title"],
      unique: true,
      minlength: [4, "Please provide a title of at least 4 characters"],
    },
    content: {
      type: [String],
      required: [true, "Please provide content"],
    },
    contentTitles: { type: [String], default: [] },
    contentCount: { type: Number, default: 0 },
    tags: { type: [String], default: ["system"] },
    labels: { type: [String], default: ["system"] },
    summary: { type: String, required: true },
    image: { type: String, default: "default.jpg" },
    readTime: { type: [Number], default: [0] },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    likeCount: { type: Number, default: 0 },
    comments: [{ type: Schema.Types.ObjectId, ref: "Comment" }],
    commentCount: { type: Number, default: 0 },
    ratings: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
      },
    ],
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    free: { type: Boolean, default: false },
    prizePerChapter: { type: Number, default: 5 },
    completed: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false, index: true },
    views: { type: Number, default: 0, index: true },
  },
  { timestamps: true }
);

StorySchema.pre("save", function () {
  if (this.isModified("title")) {
    this.slug = this.makeSlug();
  }
});

StorySchema.methods.makeSlug = function (): string {
  return slugify(this.title, {
    replacement: "-",
    remove: /[*+~.()'"!:@/?]/g,
    lower: true,
    strict: false,
    locale: "tr",
    trim: true,
  });
};

const Story: Model<IStoryDocument> =
  mongoose.models.Story ||
  mongoose.model<IStoryDocument>("Story", StorySchema);

export default Story;
