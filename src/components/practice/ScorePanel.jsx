import { RotateCcw } from 'lucide-react';
import { FOCUS_RING } from '../ui.js';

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
      className="flex items-center justify-between gap-2 border-t border-line pt-2"
    >
      {figures.map(([label, value]) => (
        <span key={label} className="flex flex-wrap items-baseline gap-x-1">
          <span className="text-[13px] text-muted">{label}</span>
          <span className="font-mono text-[15px] font-bold tabular-nums">{value}</span>
        </span>
      ))}
      <button
        type="button"
        onClick={onReset}
        aria-label="Reset session score"
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-muted ${FOCUS_RING}`}
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
