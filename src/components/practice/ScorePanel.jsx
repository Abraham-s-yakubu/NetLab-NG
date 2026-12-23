import { RotateCcw } from 'lucide-react';

export default function ScorePanel({ stats, onReset }) {
  const accuracy =
    stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  return (
    <section
      aria-label="Practice session progress"
      className="lg:col-span-5 bento-hero p-4 sm:p-5 text-white flex flex-col justify-between gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-100/90">
          Session Score
        </span>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset session score"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-white hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-teal-100/90">Score</div>
          <div className="font-mono text-base font-bold tabular-nums">
            {stats.correct}/{stats.answered}
          </div>
        </div>
        <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-teal-100/90">Accuracy</div>
          <div className="font-mono text-base font-bold tabular-nums">{accuracy}%</div>
        </div>
        <div className="rounded-2xl bg-white/14 border border-white/20 px-2.5 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-teal-100/90">Streak</div>
          <div className="font-mono text-base font-bold tabular-nums">{stats.streak}</div>
        </div>
      </div>
    </section>
  );
}
