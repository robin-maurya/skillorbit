"use client";

import { useEffect, useState } from "react";

type JournalEntry = { id: number; topic: string; content: string; date: string };

export default function JournalPage() {
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("devtrack-journals");
    if (stored) setEntries(JSON.parse(stored) as JournalEntry[]);
  }, []);

  function saveEntry() {
    if (!topic.trim() && !content.trim()) return;
    const next = [{ id: Date.now(), topic: topic.trim() || "Untitled entry", content: content.trim(), date: new Date().toLocaleDateString() }, ...entries];
    setEntries(next);
    window.localStorage.setItem("devtrack-journals", JSON.stringify(next));
    setTopic("");
    setContent("");
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <section className="page-container">
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-white/7 bg-[#10141c] p-4"><p className="text-xs text-zinc-500">Recent entries</p>{entries.length === 0 ? <p className="mt-8 text-center text-sm text-zinc-600">No entries</p> : <div className="mt-3 space-y-2">{entries.map((entry) => <button key={entry.id} onClick={() => { setTopic(entry.topic); setContent(entry.content); }} className="w-full rounded-lg border border-white/6 p-3 text-left"><p className="truncate text-xs font-medium">{entry.topic}</p><p className="mt-1 text-[10px] text-zinc-600">{entry.date}</p></button>)}</div>}</aside>
        <article className="rounded-xl border border-white/7 bg-[#10141c] p-5">
          <h2 className="text-sm font-semibold">New learning entry</h2>
          <input value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-5 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm" placeholder="Main topic" />
          <textarea value={content} onChange={(event) => setContent(event.target.value)} className="mt-3 h-64 w-full resize-none rounded-lg border border-white/8 bg-[#0b0e14] p-3 text-sm" placeholder="What did you learn today? Use Markdown..." />
          <button onClick={saveEntry} className="mt-4 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-medium">{saved ? "Saved" : "Save entry"}</button>
        </article>
      </div>
    </section>
  );
}
