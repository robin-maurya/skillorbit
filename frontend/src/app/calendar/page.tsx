export default function CalendarPage() {
  const days = Array.from({ length: 35 }, (_, i) => i - 2);
  return (
    <section className="page-container">
      <div className="rounded-xl border border-white/7 bg-[#10141c] p-5"><div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg bg-white/6">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day) => <div key={day} className="bg-[#10141c] px-3 py-2 text-xs text-zinc-500">{day}</div>)}{days.map((day, index) => <div key={index} className="min-h-24 bg-[#10141c] p-2 text-xs text-zinc-600">{day > 0 && day <= 31 ? day : ""}</div>)}</div></div>
    </section>
  );
}
