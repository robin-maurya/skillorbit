"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { register as registerUser } from "@/lib/auth";
import BrandMark from "@/components/BrandMark";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function register(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!name.trim() || !email.includes("@") || password.length < 8 || password !== confirm) {
      setError("Enter your name and a valid email, use at least 8 characters for the password, and make sure both passwords match.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await registerUser(name.trim(), email, password);
      window.localStorage.setItem("devtrack-user", JSON.stringify(user));
      window.localStorage.removeItem("devtrack-token");
      window.dispatchEvent(new Event("devtrack-auth-changed"));
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-4 text-zinc-100">
      <form onSubmit={register} className="w-full max-w-md rounded-2xl border border-white/8 bg-[#10141c] p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <BrandMark size={40} />
          <div>
            <p className="text-sm font-semibold">SkillOrbit</p>
            <h1 className="mt-1 text-xs text-zinc-500">Create your account</h1>
          </div>
        </div>
        {error && <div className="mt-4 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs text-red-300">{error}</div>}
        <input value={name} onChange={(e) => setName(e.target.value)} className="mt-6 h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm" placeholder="Full name" />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-3 h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm" placeholder="Email address" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-3 h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm" placeholder="Password (at least 8 characters)" />
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-3 h-11 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 text-sm" placeholder="Confirm password" />
        <button type="submit" disabled={submitting} className="mt-5 w-full rounded-lg bg-violet-500 py-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-60">{submitting ? "Creating account..." : "Create account"}</button>
        <p className="mt-5 text-center text-xs text-zinc-500">Already have an account? <Link href="/login" className="text-violet-400">Sign in</Link></p>
      </form>
    </main>
  );
}
