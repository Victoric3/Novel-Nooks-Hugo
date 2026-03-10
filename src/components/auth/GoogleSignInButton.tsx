"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";

export default function GoogleSignInButton() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState("");

  const handleSuccess = async (response: CredentialResponse) => {
    setError("");

    if (!response.credential) {
      setError("Google sign-in failed. No credential received.");
      return;
    }

    try {
      await loginWithGoogle(response.credential);
      router.push("/browse");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Google sign-in failed. Please try again.");
      }
    }
  };

  const handleError = () => {
    setError("Google sign-in was unsuccessful. Please try again.");
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {error && (
        <div className="w-full rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        theme="outline"
        size="large"
        width="100%"
        text="signin_with"
        shape="rectangular"
      />
    </div>
  );
}
