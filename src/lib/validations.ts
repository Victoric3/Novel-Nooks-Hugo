import { z } from "zod";

export const registerSchema = z.object({
  firstname: z.string().min(1, "First name is required"),
  lastname: z.string().min(1, "Last name is required"),
  username: z.string().min(2, "Username must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  email: z.string().email(),
  token: z.string().length(6, "Token must be 6 digits"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const storySchema = z.object({
  title: z.string().min(4, "Title must be at least 4 characters"),
  summary: z.string().min(10, "Summary must be at least 10 characters"),
  tags: z.array(z.string()).default(["system"]),
  labels: z.array(z.string()).default(["system"]),
  free: z.boolean().default(false),
  prizePerChapter: z.number().min(0).default(5),
  completed: z.boolean().default(true),
  contentTitles: z.array(z.string()).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty"),
  parentCommentId: z.string().optional(),
});

export const ratingSchema = z.object({
  rating: z.number().min(1).max(5),
});

export const giftCoinsSchema = z.object({
  authorId: z.string().min(1),
  coins: z.number().min(1, "Must gift at least 1 coin"),
});

export const convertCoinsSchema = z.object({
  coins: z.number().min(1, "Must convert at least 1 coin"),
});

export const purchaseChapterSchema = z.object({
  storyId: z.string().min(1),
  chapterIndex: z.number().min(0),
});

export const profileUpdateSchema = z.object({
  firstname: z.string().optional(),
  lastname: z.string().optional(),
  username: z.string().min(2).optional(),
  photo: z.string().optional(),
  interests: z.array(z.string()).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});
