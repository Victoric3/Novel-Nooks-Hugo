"use client";

import { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { DEFAULT_PHOTO } from "@/utils/constants";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstname: user?.firstname || "",
    lastname: user?.lastname || "",
    username: user?.username || "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Profile updated!");
        await refreshUser();
        setEditing(false);
      } else {
        setMessage(data.errorMessage);
      }
    } catch {
      setMessage("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be under 5MB");
      return;
    }

    setUploading(true);
    setMessage("");
    try {
      const uploadForm = new FormData();
      uploadForm.append("image", file);
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: uploadForm,
      });
      const uploadData = await uploadRes.json();

      if (!uploadData.success) {
        setMessage("Failed to upload image");
        return;
      }

      const res = await fetch("/api/user/profile", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo: uploadData.url }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Photo updated!");
        await refreshUser();
      } else {
        setMessage(data.errorMessage);
      }
    } catch {
      setMessage("Failed to update photo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Profile</h1>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-4">
          <div className="relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.photo || DEFAULT_PHOTO}
              alt={user.username}
              width={80}
              height={80}
              className="h-20 w-20 rounded-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_PHOTO; }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
            >
              {uploading ? (
                <svg className="h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" x2="12" y1="3" y2="15" />
                </svg>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.username}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="mt-1 text-xs text-muted-foreground capitalize">
              {user.role}
            </p>
          </div>
        </div>

        {/* Balance */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-2xl font-bold text-secondary">{user.vouchers}</p>
            <p className="text-xs text-muted-foreground">Vouchers</p>
          </div>
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-2xl font-bold text-primary">{user.coins}</p>
            <p className="text-xs text-muted-foreground">Coins</p>
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-lg bg-success/10 p-3 text-sm text-success">
            {message}
          </div>
        )}

        {/* Edit form */}
        {editing ? (
          <div className="mt-6 space-y-4">
            <Input
              label="First name"
              value={formData.firstname}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, firstname: e.target.value }))
              }
            />
            <Input
              label="Last name"
              value={formData.lastname}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, lastname: e.target.value }))
              }
            />
            <Input
              label="Username"
              value={formData.username}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, username: e.target.value }))
              }
            />
            <div className="flex gap-3">
              <Button onClick={handleSave} isLoading={saving}>
                Save
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => setEditing(true)}
          >
            Edit Profile
          </Button>
        )}
      </div>
    </div>
  );
}
