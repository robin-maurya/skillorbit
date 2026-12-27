"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthApiError, getProfile, profileImageSrc, removeProfileImage, updateProfile, uploadProfileImage, type UserProfile } from "@/lib/auth";

const emptyProfile: UserProfile = {
  id: 0,
  fullName: "",
  email: "",
  company: null,
  jobTitle: null,
  bio: null,
  location: null,
  website: null,
  profileImageUrl: null,
};

export default function SettingsPage() {
  const [goal, setGoal] = useState(90);
  const [pomodoro, setPomodoro] = useState(25);
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedSettings = window.localStorage.getItem("devtrack-settings");
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings) as { goal?: number; pomodoro?: number };
        if (typeof settings.goal === "number") setGoal(settings.goal);
        if (typeof settings.pomodoro === "number") setPomodoro(settings.pomodoro);
      } catch {
        window.localStorage.removeItem("devtrack-settings");
      }
    }

    getProfile()
      .then(setProfile)
      .catch((cause: unknown) => {
        if (cause instanceof AuthApiError && (cause.status === 401 || cause.status === 403)) {
          setError("Log in to view and update your profile.");
        } else {
          setError(cause instanceof Error ? cause.message : "Could not load your profile.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function updateField(field: keyof Omit<UserProfile, "id" | "email">, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
    if (field === "profileImageUrl") setImageFailed(false);
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const updated = await updateProfile({
        fullName: profile.fullName,
        company: profile.company,
        jobTitle: profile.jobTitle,
        bio: profile.bio,
        location: profile.location,
        website: profile.website,
        profileImageUrl: profile.profileImageUrl,
      });
      setProfile(updated);
      window.localStorage.setItem("devtrack-user", JSON.stringify({
        id: updated.id,
        name: updated.fullName,
        email: updated.email,
        profileImageUrl: updated.profileImageUrl,
      }));
      window.dispatchEvent(new Event("devtrack-auth-changed"));
      setMessage("Profile saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(file: File) {
    setError("");
    setMessage("");
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile images must be 5 MB or smaller.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) {
      setError("Choose a JPEG, PNG, GIF, or WebP image.");
      return;
    }

    setUploadingImage(true);
    try {
      const updated = await uploadProfileImage(file);
      setProfile(updated);
      setImageFailed(false);
      window.localStorage.setItem("devtrack-user", JSON.stringify({
        id: updated.id,
        name: updated.fullName,
        email: updated.email,
        profileImageUrl: updated.profileImageUrl,
      }));
      window.dispatchEvent(new Event("devtrack-auth-changed"));
      setMessage("Profile image uploaded.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not upload your profile image.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleImageRemove() {
    setError("");
    setMessage("");
    setRemovingImage(true);
    try {
      const updated = await removeProfileImage();
      setProfile(updated);
      setImageFailed(false);
      window.localStorage.setItem("devtrack-user", JSON.stringify({
        id: updated.id,
        name: updated.fullName,
        email: updated.email,
        profileImageUrl: updated.profileImageUrl,
      }));
      window.dispatchEvent(new Event("devtrack-auth-changed"));
      setMessage("Profile image removed. Your initials avatar is now active.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove your profile image.");
    } finally {
      setRemovingImage(false);
    }
  }

  const imageUrl = profileImageSrc(profile.profileImageUrl);
  const imageBusy = uploadingImage || removingImage;

  return (
    <section className="page-container">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <form onSubmit={saveProfile} className="space-y-5 rounded-xl border border-white/7 bg-[#10141c] p-5">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-500/15 text-xl font-semibold text-violet-300 ring-1 ring-violet-400/30">
              {imageUrl && !imageFailed ? <img src={imageUrl} alt="Profile" crossOrigin={profile.profileImageUrl === "/api/profile/image" ? "use-credentials" : undefined} onError={() => setImageFailed(true)} className="size-full object-cover" /> : (profile.fullName[0] || profile.email[0] || "?").toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-semibold">Profile details</h2>
              <p className="text-xs text-zinc-500">Update your account information.</p>
            </div>
          </div>

          {error && <div role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-300">{error}{error.startsWith("Log in") && <Link href="/login" className="ml-2 font-semibold underline">Log in</Link>}</div>}
          {message && <p role="status" className="text-sm text-emerald-400">{message}</p>}
          {loading ? <p className="text-sm text-zinc-500">Loading profile...</p> : profile.id === 0 ? null : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs text-zinc-500">Full name
                  <input required maxLength={150} value={profile.fullName} onChange={(event) => updateField("fullName", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" />
                </label>
                <label className="text-xs text-zinc-500">Email
                  <input readOnly value={profile.email} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-500" />
                </label>
                <label className="text-xs text-zinc-500">Company
                  <input maxLength={150} value={profile.company ?? ""} onChange={(event) => updateField("company", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" placeholder="Your company" />
                </label>
                <label className="text-xs text-zinc-500">Job title
                  <input maxLength={150} value={profile.jobTitle ?? ""} onChange={(event) => updateField("jobTitle", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" placeholder="e.g. Software Developer" />
                </label>
                <label className="text-xs text-zinc-500">Location
                  <input maxLength={150} value={profile.location ?? ""} onChange={(event) => updateField("location", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" placeholder="City, country" />
                </label>
                <label className="text-xs text-zinc-500">Website
                  <input type="url" maxLength={255} value={profile.website ?? ""} onChange={(event) => updateField("website", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" placeholder="https://example.com" />
                </label>
              </div>
              <label className="block text-xs text-zinc-500">Profile image URL (optional)
                <input type="url" maxLength={500} value={profile.profileImageUrl === "/api/profile/image" ? "" : profile.profileImageUrl ?? ""} onChange={(event) => updateField("profileImageUrl", event.target.value)} className="mt-2 block h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm text-zinc-200" placeholder="https://example.com/photo.jpg" />
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="profile-image-file" className={`cursor-pointer rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium hover:bg-white/5 ${imageBusy ? "pointer-events-none opacity-60" : ""}`}>
                  {uploadingImage ? "Uploading..." : "Upload image"}
                </label>
                <input
                  id="profile-image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="sr-only"
                  disabled={imageBusy}
                  onChange={async (event) => {
                    const input = event.currentTarget;
                    const file = input.files?.[0];
                    if (file) await handleImageUpload(file);
                    input.value = "";
                  }}
                />
                {profile.profileImageUrl && (
                  <button type="button" onClick={handleImageRemove} disabled={imageBusy} className="rounded-lg border border-red-400/20 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-400/10 disabled:opacity-60">
                    {removingImage ? "Removing..." : "Remove image"}
                  </button>
                )}
                <span className="text-xs text-zinc-500">JPEG, PNG, GIF, or WebP · max 5 MB. Removing restores your initials avatar.</span>
              </div>
              <label className="block text-xs text-zinc-500">About you
                <textarea maxLength={2000} value={profile.bio ?? ""} onChange={(event) => updateField("bio", event.target.value)} className="mt-2 block min-h-28 w-full resize-y rounded-lg border border-white/8 bg-[#0b0e14] p-3 text-sm text-zinc-200" placeholder="A short description..." />
              </label>
              <button type="submit" disabled={saving || imageBusy} className="rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-400 disabled:opacity-60">{saving ? "Saving..." : "Save profile"}</button>
            </>
          )}
        </form>

        <article className="h-fit space-y-5 rounded-xl border border-white/7 bg-[#10141c] p-5">
          <h2 className="text-sm font-semibold">Learning preferences</h2>
          <label className="block text-xs text-zinc-500">Daily study target (minutes)
            <input type="number" min={1} value={goal} onChange={(event) => setGoal(Number(event.target.value))} className="mt-2 block w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm text-zinc-200" />
          </label>
          <label className="block text-xs text-zinc-500">Pomodoro duration (minutes)
            <input type="number" min={1} value={pomodoro} onChange={(event) => setPomodoro(Number(event.target.value))} className="mt-2 block w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm text-zinc-200" />
          </label>
          <button onClick={() => window.localStorage.setItem("devtrack-settings", JSON.stringify({ goal, pomodoro }))} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium">Save preferences</button>
        </article>
      </div>
    </section>
  );
}
