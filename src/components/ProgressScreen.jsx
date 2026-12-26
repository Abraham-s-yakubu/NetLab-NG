import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, CircleDashed, TriangleAlert } from 'lucide-react';
import Backup from './Backup.jsx';
import { LESSONS } from '../lib/lessons.js';
import { dueCards } from '../lib/leitner.js';
import { nextStep } from '../lib/nextStep.js';
import { summarise } from '../lib/results.js';
import { loadProgress } from '../lib/savedProgress.js';
import { STORIES } from '../lib/stories.js';
import { BODY, FOCUS_RING, HEADING, META, PRIMARY } from './ui.js';

const storage = () => localStorage;

// Each status has its own icon and words, so colour is never the only sign.
const STATUS = {
  weak: { label: 'Needs practice', Icon: TriangleAlert, look: 'text-amber-800' },
  started: { label: 'Just started', Icon: CircleDashed, look: 'text-muted' },
  good: { label: 'Going well', Icon: CheckCircle2, look: 'text-brand-dark' }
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
    <div className="mx-auto max-w-xl space-y-6">
      <section aria-label="Suggested next step" className="space-y-2">
        <p className="text-[13px] font-semibold text-brand">Next step</p>
        <h2 className="text-[22px] font-bold leading-tight">{next.title}</h2>
        <p className={BODY}>{next.why}</p>
        <button
          type="button"
          onClick={() => onNavigate(next.page, next.item)}
          className={`${PRIMARY} w-full`}
        >
          {next.button}
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </section>

      <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
        {counts.map(([label, value]) => (
          <div key={label} className="px-1 py-2.5 text-center">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-mono text-[17px] font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-label="Topics">
        <h2 className={HEADING}>Your topics</h2>
        <p className={META}>
          {tried.length
            ? 'Based on your first try in up to 10 recent questions. Tap one to practise.'
            : 'Answer questions in a lesson, quiz or problem and your scores show here.'}
        </p>
        <ul className="mt-2 divide-y divide-line">
          {tried.map((topic) => {
            const { label, Icon, look } = STATUS[topic.status];
            return (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(topic.page, topic.item)}
                  className={`flex min-h-14 w-full items-center gap-2 rounded-control py-2 text-left ${FOCUS_RING}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-snug">{topic.label}</span>
                    <span className={`block ${META}`}>
                      {topic.right} of {topic.total} right
                    </span>
                  </span>
                  <span className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${look}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <details open={backupOpen} className="border-y border-line">
        <summary
          className={`min-h-12 cursor-pointer rounded-control py-3 text-[15px] font-bold ${FOCUS_RING}`}
        >
          Back up or move your progress
        </summary>
        <Backup onRestore={() => setProgress(loadProgress(storage))} />
      </details>
    </div>
  );
}
