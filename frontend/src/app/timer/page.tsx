"use client";

import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { useEffect, useState } from "react";

export default function TimerPage() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState("Core Java");

  useEffect(() => {
    const saved = window.localStorage.getItem("devtrack-timer");
    if (saved) {
      const timer = JSON.parse(saved) as { seconds: number; running: boolean; endAt?: number; subject: string };
      setSubject(timer.subject);
      if (timer.running && timer.endAt) {
        setSeconds(Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000)));
        setRunning(timer.endAt > Date.now());
      } else {
        setSeconds(timer.seconds);
      }
    }
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const saved = window.localStorage.getItem("devtrack-timer");
      if (!saved) return;
      const timer = JSON.parse(saved) as { endAt?: number };
      if (timer.endAt) setSeconds(Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  function startTimer() {
    const endAt = Date.now() + seconds * 1000;
    setRunning(true);
    window.localStorage.setItem("devtrack-timer", JSON.stringify({ seconds, running: true, endAt, subject }));
  }

  function pauseTimer() {
    setRunning(false);
    window.localStorage.setItem("devtrack-timer", JSON.stringify({ seconds, running: false, subject }));
  }

  function resetTimer() {
    setRunning(false);
    setSeconds(25 * 60);
    window.localStorage.setItem("devtrack-timer", JSON.stringify({ seconds: 25 * 60, running: false, subject }));
  }

  function stopTimer() {
    setRunning(false);
    window.localStorage.setItem("devtrack-timer", JSON.stringify({ seconds: 0, running: false, subject }));
  }

  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");

  return (
    <section className="page-container">
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <article className="flex min-h-[520px] flex-col items-center justify-center rounded-xl border border-white/7 bg-[#10141c] p-6">
          <div className="mb-8 text-center">
            <p className="text-xs text-zinc-500">FOCUS SESSION</p>
            <p className="mt-2 text-sm text-violet-300">{subject}</p>
          </div>
          <div className="font-mono text-7xl font-semibold tracking-tight md:text-8xl">{minutes}:{remainder}</div>
          <div className="mt-10 flex items-center gap-3">
            <button onClick={startTimer} className="flex size-12 items-center justify-center rounded-full bg-violet-500 text-white hover:bg-violet-400" aria-label="Start timer"><Play className="size-5 fill-current" /></button>
            <button onClick={pauseTimer} className="flex size-12 items-center justify-center rounded-full border border-white/10 text-zinc-300" aria-label="Pause timer"><Pause className="size-5" /></button>
            <button onClick={resetTimer} className="flex size-12 items-center justify-center rounded-full border border-white/10 text-zinc-300" aria-label="Reset timer"><RotateCcw className="size-5" /></button>
            <button onClick={stopTimer} className="flex size-12 items-center justify-center rounded-full border border-red-400/20 text-red-400" aria-label="Stop timer"><Square className="size-4 fill-current" /></button>
          </div>
        </article>
        <aside className="rounded-xl border border-white/7 bg-[#10141c] p-5">
          <h2 className="text-sm font-semibold">Session setup</h2>
          <label className="mt-5 block text-xs text-zinc-500">Subject
            <select value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-2 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm text-zinc-200">
              <option>Core Java</option><option>Spring Boot</option><option>Data Structures</option><option>Next.js</option>
            </select>
          </label>
          <label className="mt-4 block text-xs text-zinc-500">Topic
            <input className="mt-2 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm" placeholder="Enter topic" />
          </label>
          <label className="mt-4 block text-xs text-zinc-500">Mode
            <select className="mt-2 w-full rounded-lg border border-white/8 bg-[#0b0e14] px-3 py-2.5 text-sm text-zinc-200">
              <option>Pomodoro</option><option>Deep work</option><option>Review</option>
            </select>
          </label>
          <label className="mt-4 block text-xs text-zinc-500">Notes
            <textarea className="mt-2 h-24 w-full resize-none rounded-lg border border-white/8 bg-[#0b0e14] p-3 text-sm" placeholder="What are you working on?" />
          </label>
        </aside>
      </div>
    </section>
  );
}
