import mongoose, { Schema, Model, Document } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

export interface IUserDocument extends Document {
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
  readList: mongoose.Types.ObjectId[];
  readListLength: number;
  likes: mongoose.Types.ObjectId[];
  preferences: object[];
  ipAddress: string[];
  deviceInfo: object[];
  tokenVersion: number;
  sessions: {
    token: string;
    device?: object;
    lastActive: Date;
    expiresAt: Date;
    ipAddress?: string;
    unverified?: boolean;
  }[];
  validTokens: string[];
  maxSessions: number;
  passwordHistory: string[];
  googleId?: string;
  authProvider: "local" | "google";
  vouchers: number;
  lastVoucherTime: Date | null;
  coins: number;
  free: boolean;
  purchased: { slug: string; chapter: number[] }[];
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  createdAt: Date;
  updatedAt: Date;
  generateJwtFromUser(): string;
  getResetPasswordTokenFromUser(): string;
  createToken(): string;
  isPasswordPreviouslyUsed(newPassword: string): Promise<boolean>;
  addSession(sessionData: {
    token: string;
    device?: object;
    ipAddress?: string;
    unverified?: boolean;
  }): Promise<void>;
  validateSession(token: string): boolean;
  cleanupSessions(): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>(
  {
    firstname: String,
    lastname: String,
    birthdate: { type: String, default: "Not available" },
    interests: {
      type: [String],
      default: [
        "Romance", "Werewolf", "Mafia", "System", "Fantasy", "Urban",
        "YA/TEEN", "Paranormal", "Mystery/Thriller", "Eastern", "Games",
        "History", "MM Romance", "Sci-Fi", "War", "Other",
      ],
    },
    temporary: Boolean,
    isAnonymous: { type: Boolean, default: false },
    anonymousId: { type: String, unique: true, sparse: true },
    accountType: {
      type: String,
      enum: ["anonymous", "registered", "converted"],
      default: "registered",
    },
    username: { type: String, required: [true, "Please provide a username"] },
    photo: {
      type: String,
      default: "https://cdn.pixabay.com/photo/2020/06/30/10/23/icon-5355896_150.png",
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please fill a valid email address",
      ],
    },
    emailStatus: { type: String, default: "pending" },
    password: {
      type: String,
      minlength: [6, "Please provide a password with min length: 6"],
      required: [true, "Please provide a password"],
      select: false,
    },
    role: {
      type: String,
      default: "user",
      enum: ["user", "admin", "employee"],
    },
    verificationToken: { type: String, default: "" },
    verificationTokenExpires: { type: Number, default: -1 },
    readList: [{ type: Schema.Types.ObjectId, ref: "Story" }],
    readListLength: { type: Number, default: 0 },
    likes: [{ type: Schema.Types.ObjectId, ref: "Story" }],
    preferences: { type: [Object], default: [] },
    ipAddress: { type: [String], default: [] },
    deviceInfo: { type: [Object], default: [] },
    tokenVersion: { type: Number, default: 0 },
    sessions: [
      {
        token: String,
        device: Object,
        lastActive: Date,
        expiresAt: Date,
        ipAddress: String,
        unverified: Boolean,
      },
    ],
    validTokens: [String],
    maxSessions: { type: Number, default: 5 },
    passwordHistory: { type: [String], select: false, default: [] },
    googleId: { type: String, sparse: true, index: true },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    vouchers: { type: Number, default: 0 },
    lastVoucherTime: { type: Date, default: null },
    coins: { type: Number, default: 0 },
    free: { type: Boolean, default: true },
    purchased: { type: [Object], default: [] },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.generateJwtFromUser = function (): string {
  const { JWT_SECRET_KEY, JWT_EXPIRE } = process.env;
  const payload = {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
    tokenVersion: this.tokenVersion,
  };
  // 60 days in seconds
  const expiresInSeconds = 60 * 24 * 60 * 60;
  return jwt.sign(payload, JWT_SECRET_KEY!, { expiresIn: expiresInSeconds });
};

UserSchema.methods.getResetPasswordTokenFromUser = function (): string {
  const randomHexString = crypto.randomBytes(20).toString("hex");
  const resetPasswordToken = crypto
    .createHash("SHA256")
    .update(randomHexString)
    .digest("hex");
  this.resetPasswordToken = resetPasswordToken;
  this.resetPasswordExpire = new Date(Date.now() + 1200000);
  return resetPasswordToken;
};

UserSchema.methods.createToken = function (): string {
  const verificationToken = Math.floor(
    100000 + Math.random() * 900000
  ).toString();
  this.verificationToken = crypto
    .createHash("shake256")
    .update(verificationToken)
    .digest("hex");
  this.verificationTokenExpires = Date.now() + 20 * 60 * 1000;
  return verificationToken;
};

UserSchema.methods.isPasswordPreviouslyUsed = async function (
  newPassword: string
): Promise<boolean> {
  const user = await (this.constructor as Model<IUserDocument>)
    .findById(this._id)
    .select("+passwordHistory");
  if (!user?.passwordHistory) return false;
  for (const oldPassword of user.passwordHistory) {
    if (await bcrypt.compare(newPassword, oldPassword)) return true;
  }
  return false;
};

UserSchema.methods.addSession = async function (sessionData: {
  token: string;
  device?: object;
  ipAddress?: string;
  unverified?: boolean;
}): Promise<void> {
  this.sessions = this.sessions || [];
  this.validTokens = this.validTokens || [];

  const now = Date.now();
  const expiredSessionTokens = this.sessions
    .filter((s: { expiresAt: Date }) => new Date(s.expiresAt).getTime() <= now)
    .map((s: { token: string }) => s.token);

  this.sessions = this.sessions.filter(
    (s: { expiresAt: Date }) => new Date(s.expiresAt).getTime() > now
  );
  this.validTokens = this.validTokens.filter(
    (t: string) => !expiredSessionTokens.includes(t)
  );

  if (this.sessions.length >= this.maxSessions) {
    const oldestSession = this.sessions[0];
    const oldestToken = oldestSession.token;
    this.sessions.shift();
    const tokenIndex = this.validTokens.findIndex(
      (t: string) => t === oldestToken
    );
    if (tokenIndex !== -1) this.validTokens.splice(tokenIndex, 1);
  }

  this.sessions.push({
    ...sessionData,
    lastActive: new Date(),
    expiresAt: new Date(now + 30 * 24 * 60 * 60 * 1000),
  });
};

UserSchema.methods.validateSession = function (token: string): boolean {
  return (
    this.validTokens &&
    this.validTokens.includes(
      crypto.createHash("sha256").update(token).digest("hex")
    )
  );
};

UserSchema.methods.cleanupSessions = async function (): Promise<boolean> {
  const now = Date.now();
  const expiredSessions = this.sessions.filter(
    (s: { expiresAt: Date }) => new Date(s.expiresAt).getTime() <= now
  );

  if (expiredSessions.length > 0) {
    const expiredTokens = expiredSessions.map(
      (s: { token: string }) => s.token
    );
    this.sessions = this.sessions.filter(
      (s: { expiresAt: Date }) => new Date(s.expiresAt).getTime() > now
    );
    this.validTokens = this.validTokens.filter(
      (t: string) => !expiredTokens.includes(t)
    );
    await this.save();
    return true;
  }
  return false;
};

const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);

export default User;
