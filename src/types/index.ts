import { Types } from "mongoose";

export interface IUser {
  _id: Types.ObjectId;
  firstname?: string;
  lastname?: string;
  birthdate?: string;
  interests: string[];
  temporary?: boolean;
  isAnonymous: boolean;
  anonymousId?: string;
  accountType: "anonymous" | "registered" | "converted";
  username: string;
  photo: string;
  email: string;
  emailStatus: string;
  password: string;
  role: "user" | "admin" | "employee";
  verificationToken: string;
  verificationTokenExpires: number;
  readList: Types.ObjectId[];
  readListLength: number;
  likes: Types.ObjectId[];
  preferences: object[];
  ipAddress: string[];
  deviceInfo: object[];
  tokenVersion: number;
  sessions: ISession[];
  validTokens: string[];
  maxSessions: number;
  passwordHistory: string[];
  googleId?: string;
  authProvider: "local" | "google";
  vouchers: number;
  lastVoucherTime: Date | null;
  coins: number;
  free: boolean;
  purchased: IPurchased[];
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISession {
  token: string;
  device?: object;
  lastActive: Date;
  expiresAt: Date;
  ipAddress?: string;
  unverified?: boolean;
}

export interface IPurchased {
  slug: string;
  chapter: number[];
}

export interface IStory {
  _id: Types.ObjectId;
  author: Types.ObjectId | IUser;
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
  likes: Types.ObjectId[];
  likeCount: number;
  comments: Types.ObjectId[];
  commentCount: number;
  ratings: IRating[];
  averageRating: number;
  ratingCount: number;
  free: boolean;
  prizePerChapter: number;
  completed: boolean;
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRating {
  user: Types.ObjectId;
  rating: number;
}

export interface IComment {
  _id: Types.ObjectId;
  story: Types.ObjectId;
  content: string;
  author: {
    _id: Types.ObjectId;
    username: string;
    photo: string;
  };
  likes: Types.ObjectId[];
  likeCount: number;
  parentComment: Types.ObjectId | null;
  replies: Types.ObjectId[];
  taggedReply: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  title: string;
  body: string;
  type: "info" | "warning" | "error" | "success";
  data?: Map<string, unknown>;
  status: "sent" | "delivered" | "failed";
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errorMessage?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  page: number;
  pages: number;
  total: number;
}

export interface JwtPayload {
  id: string;
  username: string;
  email: string;
  tokenVersion: number;
}

export interface CoinPack {
  id: string;
  coins: number;
  price: number;
  label: string;
}
