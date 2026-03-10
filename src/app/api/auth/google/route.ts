import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { setAuthCookie, hashToken } from "@/lib/auth";
import { SIGNUP_VOUCHER_BONUS } from "@/utils/constants";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function generateUsername(): string {
  const adjectives = ["Happy", "Brave", "Clever", "Swift", "Bold", "Calm"];
  const nouns = ["Reader", "Writer", "Dreamer", "Scholar", "Seeker", "Muse"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${adj}${noun}${num}`;
}

async function getGoogleUserInfo(token: string): Promise<{
  email: string;
  name: string;
  picture: string;
  googleId: string;
} | null> {
  // First try as ID token
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (payload?.email) {
      return {
        email: payload.email,
        name: payload.name || "",
        picture: payload.picture || "",
        googleId: payload.sub,
      };
    }
  } catch {
    // Not a valid ID token, try as access token
  }

  // Try as access token via Google userinfo endpoint
  try {
    const res = await fetch(
      `https://www.googleapis.com/oauth2/v3/userinfo`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data.email) {
        return {
          email: data.email,
          name: data.name || "",
          picture: data.picture || "",
          googleId: data.sub,
        };
      }
    }
  } catch {
    // Neither worked
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const googleToken = body.idToken || body.accessToken;

    if (!googleToken) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Google token is required" },
        { status: 400 }
      );
    }

    const googleUser = await getGoogleUserInfo(googleToken);
    if (!googleUser) {
      return NextResponse.json(
        { status: "failed", errorMessage: "Invalid Google token" },
        { status: 400 }
      );
    }

    const { email, name, picture, googleId } = googleUser;

    // Find existing Google user
    let user = await User.findOne({
      $or: [
        { email, authProvider: "google" },
        { googleId },
      ],
    });

    const ipAddress = req.headers.get("x-forwarded-for") || "unknown";

    if (user) {
      // Update existing user
      user.photo = picture || user.photo;
      user.firstname = name?.split(" ")[0] || user.firstname;
      user.lastname = name?.split(" ").slice(1).join(" ") || user.lastname;
    } else {
      // Check if email exists with password auth
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return NextResponse.json(
          {
            status: "auth_method_mismatch",
            errorMessage: "This email is registered with password authentication. Please sign in with your password.",
          },
          { status: 400 }
        );
      }

      // Create new Google user
      const randomPassword = crypto.randomBytes(20).toString("hex");
      user = await User.create({
        email,
        firstname: name?.split(" ")[0] || "",
        lastname: name?.split(" ").slice(1).join(" ") || "",
        googleId,
        photo: picture,
        ipAddress: [ipAddress],
        deviceInfo: [],
        emailStatus: "confirmed",
        authProvider: "google",
        isAnonymous: false,
        username: generateUsername(),
        password: randomPassword,
        vouchers: SIGNUP_VOUCHER_BONUS,
        anonymousId: crypto.randomBytes(16).toString("hex"),
      });
    }

    // Generate token and session
    const token = user.generateJwtFromUser();
    const hashedToken = hashToken(token);

    await user.addSession({
      token: hashedToken,
      ipAddress,
    });

    user.validTokens = user.validTokens || [];
    user.validTokens.push(hashedToken);
    await user.save();

    // Set cookie
    const cookie = setAuthCookie(token);
    const response = NextResponse.json({
      status: "success",
      message: user.createdAt === user.updatedAt ? "Welcome to Novel Nooks!" : "Welcome back!",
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
      },
    });

    response.cookies.set(cookie.name, cookie.value, cookie.options as Parameters<typeof response.cookies.set>[2]);
    return response;
  } catch (error) {
    console.error("Google sign in error:", error);
    return NextResponse.json(
      { status: "failed", errorMessage: "Could not verify Google credentials" },
      { status: 500 }
    );
  }
}
