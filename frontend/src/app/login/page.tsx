"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useState } from "react";
import { login as loginUser } from "@/lib/auth";
import BrandMark from "@/components/BrandMark";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!email.includes("@") || !password) {
      setError("Enter your registered email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await loginUser(email, password);
      window.localStorage.setItem("devtrack-user", JSON.stringify(user));
      window.localStorage.removeItem("devtrack-token");
      window.dispatchEvent(new Event("devtrack-auth-changed"));
      router.push("/");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-4 text-zinc-100">
      <form onSubmit={login} className="w-full max-w-md rounded-2xl border border-white/8 bg-[#10141c] p-6 shadow-2xl md:p-8">
        <div className="mb-8 flex items-center gap-3">
          <BrandMark size={40} />
          <div><h1 className="text-xl font-semibold">Welcome back</h1><p className="text-xs text-zinc-500">Sign in to SkillOrbit</p></div>
        </div>
        {error && <div role="alert" className="mb-4 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-xs text-red-300">{error}{error.includes("No account exists") && <Link href="/register" className="ml-2 font-semibold underline">Register</Link>}</div>}
        <label className="block text-xs text-zinc-500">Email
          <div className="mt-2 flex items-center rounded-lg border border-white/8 bg-[#0b0e14] px-3"><Mail className="size-4 text-zinc-600" /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 flex-1 bg-transparent px-3 text-sm text-zinc-200 outline-none" placeholder="you@example.com" /></div>
        </label>
        <label className="mt-4 block text-xs text-zinc-500">Password
          <div className="mt-2 flex items-center rounded-lg border border-white/8 bg-[#0b0e14] px-3"><LockKeyhole className="size-4 text-zinc-600" /><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 flex-1 bg-transparent px-3 text-sm text-zinc-200 outline-none" placeholder="Your registered password" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="text-zinc-500" aria-label="Show password">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
        </label>
        <button type="submit" disabled={submitting} className="mt-6 w-full rounded-lg bg-violet-500 py-3 text-sm font-semibold text-white hover:bg-violet-400 disabled:cursor-wait disabled:opacity-60">{submitting ? "Verifying account..." : "Sign in"}</button>
        <p className="mt-5 text-center text-xs text-zinc-500">New to SkillOrbit? <Link href="/register" className="text-violet-400 hover:text-violet-300">Create account</Link></p>
      </form>
    </main>
  );
}
