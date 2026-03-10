import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { requireAuth } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        email: user.email,
        photo: user.photo,
        role: user.role,
        vouchers: user.vouchers,
        coins: user.coins,
        interests: user.interests,
        readListLength: user.readListLength,
        createdAt: user.createdAt,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const user = await requireAuth(req);

    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { status: "failed", errorMessage: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const updates = parsed.data;

    // Check username uniqueness
    if (updates.username && updates.username !== user.username) {
      const existing = await User.findOne({ username: updates.username });
      if (existing) {
        return NextResponse.json(
          { status: "failed", errorMessage: "Username already taken" },
          { status: 400 }
        );
      }
    }

    Object.assign(user, updates);
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Profile updated",
      user: {
        _id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        email: user.email,
        photo: user.photo,
        interests: user.interests,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Internal server error" },
      { status: 500 }
    );
  }
}
