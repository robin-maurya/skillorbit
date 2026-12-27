"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [name, setName] = useState("");

  useEffect(() => {
    const updateName = () => {
      const value = window.localStorage.getItem("devtrack-user");
      if (!value) {
        setName("");
        return;
      }
      try {
        const user = JSON.parse(value) as { name?: string; email?: string };
        setName(user.name?.trim() || user.email?.split("@")[0] || "");
      } catch {
        setName("");
      }
    };
    updateName();
    window.addEventListener("devtrack-auth-changed", updateName);
    return () => window.removeEventListener("devtrack-auth-changed", updateName);
  }, []);

  return (
    <section className="page-container">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">{name ? `Good to see you, ${name}.` : "Welcome to SkillOrbit."}</h2>
            <p className="mt-1 text-sm text-zinc-500">{name ? "Your learning workspace is ready." : "Explore your learning workspace. Log in to save and track your progress."}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Today", "0m", "Daily target 90m"],
              ["This week", "0m", "No sessions yet"],
              ["Tasks", "0", "No completed tasks"],
              ["Problems", "0", "No solved problems"],
            ].map(([title, value, detail]) => (
              <article key={title} className="rounded-xl border border-white/7 bg-[#10141c] p-4">
                <p className="text-xs text-zinc-500">{title}</p>
                <p className="mt-3 text-2xl font-semibold">{value}</p>
                <p className="mt-1 text-xs text-zinc-600">{detail}</p>
              </article>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <article className="min-h-72 rounded-xl border border-white/7 bg-[#10141c] p-5">
              <h3 className="text-sm font-semibold">Weekly study activity</h3>
              <div className="mt-10 flex h-40 items-end justify-center border-b border-white/6 text-xs text-zinc-600">
                No study sessions recorded
              </div>
            </article>
            <article className="min-h-72 rounded-xl border border-white/7 bg-[#10141c] p-5">
              <h3 className="text-sm font-semibold">Today&apos;s plan</h3>
              <div className="mt-10 rounded-lg border border-dashed border-white/8 py-12 text-center text-sm text-zinc-600">
                Nothing scheduled
              </div>
            </article>
          </div>
    </section>
  );
}
