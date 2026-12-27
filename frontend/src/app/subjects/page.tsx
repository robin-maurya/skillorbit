"use client";
import { Plus } from "lucide-react";
import { useState } from "react";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState(["Core Java", "Advanced Java", "Spring Boot", "SQL and MySQL", "JavaScript", "TypeScript", "React.js", "Next.js", "Data Structures and Algorithms"]);
  return (
    <section className="page-container">
      <div className="mb-5 flex justify-end"><button onClick={() => { const name = window.prompt("Subject name"); if (name?.trim()) setSubjects((items) => [...items, name.trim()]); }} className="flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-medium"><Plus className="size-4" /> Add subject</button></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{subjects.map((subject) => <article key={subject} className="rounded-xl border border-white/7 bg-[#10141c] p-5"><h2 className="text-sm font-semibold">{subject}</h2><p className="mt-2 text-xs text-zinc-600">0 topics completed</p><div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full w-0 bg-violet-500" /></div></article>)}</div>
    </section>
  );
}
