"use client";

import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type Task = { id: number; title: string; subject: string; priority: string; completed: boolean };

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Core Java");

  useEffect(() => {
    const saved = window.localStorage.getItem("devtrack-tasks");
    if (saved) setTasks(JSON.parse(saved) as Task[]);
  }, []);

  function saveTasks(nextTasks: Task[]) {
    setTasks(nextTasks);
    window.localStorage.setItem("devtrack-tasks", JSON.stringify(nextTasks));
  }

  function addTask() {
    if (!title.trim()) return;
    saveTasks([...tasks, { id: Date.now(), title: title.trim(), subject, priority: "Medium", completed: false }]);
    setTitle("");
  }

  return (
    <section className="page-container">
      <div className="flex flex-wrap gap-2">
        <input value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addTask()} className="min-w-0 basis-full rounded-lg border border-white/8 bg-[#10141c] px-3 py-2.5 text-sm sm:flex-1 sm:basis-auto" placeholder="Add a learning task" />
        <select value={subject} onChange={(event) => setSubject(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-white/8 bg-[#10141c] px-3 text-sm sm:flex-none"><option>Core Java</option><option>Spring Boot</option><option>DSA</option></select>
        <button onClick={addTask} className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 text-sm font-medium hover:bg-violet-400"><Plus className="size-4" /> Add</button>
      </div>
      <div className="mt-5 space-y-2">
        {tasks.length === 0 && <div className="rounded-xl border border-dashed border-white/8 py-16 text-center text-sm text-zinc-600">No learning tasks yet</div>}
        {tasks.map((task) => (
          <article key={task.id} className="flex items-center gap-3 rounded-xl border border-white/7 bg-[#10141c] p-4">
            <button onClick={() => saveTasks(tasks.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item))} className={`flex size-6 shrink-0 items-center justify-center rounded-md border ${task.completed ? "border-violet-500 bg-violet-500" : "border-white/15"}`} aria-label="Toggle task"><Check className={`size-3.5 ${task.completed ? "block" : "hidden"}`} /></button>
            <div className="min-w-0 flex-1"><p className={`break-words text-sm ${task.completed ? "text-zinc-600 line-through" : ""}`}>{task.title}</p><p className="mt-1 text-xs text-zinc-600">{task.subject}</p></div>
            <span className="shrink-0 rounded-full bg-amber-400/10 px-2 py-1 text-[10px] text-amber-300">{task.priority}</span>
            <button onClick={() => saveTasks(tasks.filter((item) => item.id !== task.id))} className="shrink-0 p-2 text-zinc-600 hover:text-red-400" aria-label="Delete task"><Trash2 className="size-4" /></button>
          </article>
        ))}
      </div>
    </section>
  );
}
