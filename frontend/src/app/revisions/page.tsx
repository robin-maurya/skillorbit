export default function RevisionsPage() {
  return (
    <section className="page-container">
      <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">{["Today","Upcoming","Completed","Overdue"].map((label, index) => <button key={label} className={`w-full rounded-lg px-3 py-2 text-center text-xs sm:w-auto ${index === 0 ? "bg-violet-500/15 text-violet-300" : "border border-white/8 text-zinc-500"}`}>{label}</button>)}</div>
      <div className="rounded-xl border border-dashed border-white/8 py-20 text-center text-sm text-zinc-600">No revision activities scheduled</div>
    </section>
  );
}
