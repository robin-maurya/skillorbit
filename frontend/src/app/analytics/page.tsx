"use client";
import { BarChart3, Clock3, Target, Trophy, type LucideIcon } from "lucide-react";

export default function AnalyticsPage() {
  const metrics: Array<[string, string, LucideIcon]> = [
    ["Study time", "0h", Clock3],
    ["Daily average", "0m", Target],
    ["Consistency", "0%", BarChart3],
    ["Longest streak", "0 days", Trophy],
  ];
  return (
    <section className="page-container">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{metrics.map(([title, value, Icon]) => <article key={title} className="rounded-xl border border-white/7 bg-[#10141c] p-4"><div className="flex justify-between"><p className="text-xs text-zinc-500">{title}</p><Icon className="size-4 text-violet-400" /></div><p className="mt-4 text-2xl font-semibold">{value}</p></article>)}</div>
      <div className="mt-4 rounded-xl border border-white/7 bg-[#10141c] p-5"><h2 className="text-sm font-semibold">Study duration</h2><div className="mt-10 flex h-52 items-center justify-center border-b border-white/6 text-sm text-zinc-600">No analytics data available</div></div>
    </section>
  );
}
