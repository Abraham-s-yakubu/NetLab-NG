import { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import Backup from './Backup.jsx';
import { LESSONS } from '../lib/lessons.js';
import { dueCards } from '../lib/leitner.js';
import { nextStep } from '../lib/nextStep.js';
import { summarise } from '../lib/results.js';
import { loadProgress } from '../lib/savedProgress.js';
import { STORIES } from '../lib/stories.js';

const storage = () => localStorage;
const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

const STATUS = {
  weak: { label: 'Needs practice', look: 'bg-amber-100 text-amber-900' },
  started: { label: 'Just started', look: 'bg-sky-100 text-sky-900' },
  good: { label: 'Going well', look: 'bg-teal-100 text-teal-900' }
};

/** What has been done, which topics are weak, and what to do next. */
export default function ProgressScreen({ onNavigate }) {
  const [progress, setProgress] = useState(() => loadProgress(storage));
  // The Learn page's "Back it up" link arrives asking for the backup.
  const [backupOpen] = useState(() => Boolean(window.history.state?.backup));
  const now = Date.now();
  const next = nextStep(progress, now);
  // Only what has been tried, with the topics needing work first.
  const order = Object.keys(STATUS);
  const tried = summarise(progress.results)
    .filter((topic) => topic.total > 0)
    .sort(
      (a, b) =>
        order.indexOf(a.status) - order.indexOf(b.status) || a.right / a.total - b.right / b.total
    );
  const counts = [
    ['Lessons', `${progress.done.length}/${LESSONS.length}`],
    ['Problems', `${progress.stories.length}/${STORIES.length}`],
    ['Due review', dueCards(progress.deck, now).length]
  ];

  return (
    <div className="mx-auto max-w-xl space-y-3">
      <section aria-label="Suggested next step" className="bento-hero p-4 text-white">
        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-100">Next step</p>
        <h2 className="mt-1 text-base font-bold leading-snug">{next.title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-teal-50">{next.why}</p>
        <button
          type="button"
          onClick={() => onNavigate(next.page, next.item)}
          className="clay-pill mt-3 inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {next.button}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>

      <dl className="grid grid-cols-3 gap-2">
        {counts.map(([label, value]) => (
          <div key={label} className="bento-card px-2 py-2.5 text-center">
            <dt className="text-[11px] font-semibold text-slate-600">{label}</dt>
            <dd className="font-mono text-lg font-bold tabular-nums text-teal-900">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-label="Topics" className="bento-card p-3 space-y-1">
        <div className="px-1 pb-1">
          <h2 className="text-sm font-bold text-slate-900">Your topics</h2>
          <p className="text-[11px] leading-relaxed text-slate-600">
            {tried.length
              ? 'Based on your first try in up to 10 recent questions. Tap one to practise.'
              : 'Answer questions in a lesson, quiz or problem and your scores show here.'}
          </p>
        </div>
        <ul className="divide-y divide-slate-100">
          {tried.map((topic) => (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => onNavigate(topic.page, topic.item)}
                className={`flex min-h-12 w-full items-center gap-2 rounded-xl px-1 py-1.5 text-left ${FOCUS_RING}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-slate-900">{topic.label}</span>
                  <span className="block text-[11px] text-slate-600">
                    {topic.right} of {topic.total} right
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS[topic.status].look}`}
                >
                  {STATUS[topic.status].label}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <details open={backupOpen} className="bento-card px-4 py-1">
        <summary className={`min-h-11 cursor-pointer rounded-xl py-3 text-sm font-bold text-slate-900 ${FOCUS_RING}`}>
          Back up or move your progress
        </summary>
        <Backup onRestore={() => setProgress(loadProgress(storage))} />
      </details>
    </div>
  );
}
