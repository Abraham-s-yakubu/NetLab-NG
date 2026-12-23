import { RotateCcw } from 'lucide-react';

/** The session score on one line, with a reset button. */
export default function ScorePanel({ stats, onReset }) {
  const accuracy =
    stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;
  const figures = [
    ['Score', `${stats.correct}/${stats.answered}`],
    ['Accuracy', `${accuracy}%`],
    ['Streak', stats.streak]
  ];

  return (
    <div
      role="group"
      aria-label="Practice session progress"
      className="clay-well flex items-center justify-between gap-2 py-0.5 pl-3 pr-0.5"
    >
      {figures.map(([label, value]) => (
        <span key={label} className="flex flex-wrap items-baseline gap-x-1">
          <span className="text-[11px] font-semibold text-slate-600">{label}</span>
          <span className="font-mono text-sm font-bold tabular-nums text-teal-900">{value}</span>
        </span>
      ))}
      <button
        type="button"
        onClick={onReset}
        aria-label="Reset session score"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
