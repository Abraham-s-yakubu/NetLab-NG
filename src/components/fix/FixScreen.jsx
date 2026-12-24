import { useCallback, useState } from 'react';
import { CheckCircle2, ChevronRight, Wrench } from 'lucide-react';
import StoryView from './StoryView.jsx';
import { useHistoryItem } from '../useHistoryItem.js';
import { STORIES, STORIES_KEY, cleanSolved } from '../../lib/stories.js';
import { readJson, writeJson } from '../../lib/storage.js';

const storage = () => localStorage;

export default function FixScreen() {
  const [solved, setSolved] = useState(() => cleanSolved(readJson(storage, STORIES_KEY, [])));
  const { openId, open, replace, close } = useHistoryItem('story', STORIES, 'fix');

  const solve = useCallback((id) => {
    setSolved((previous) => {
      const next = cleanSolved([...previous, id]);
      writeJson(storage, STORIES_KEY, next);
      return next;
    });
  }, []);

  const index = STORIES.findIndex((story) => story.id === openId);
  if (index >= 0) {
    return (
      <StoryView
        key={openId}
        story={STORIES[index]}
        following={STORIES[index + 1]}
        onSolve={solve}
        onExit={close}
        onOpen={replace}
      />
    );
  }

  return (
    <div className="space-y-3">
      <section className="bento-hero p-4 text-white">
        <h2 className="text-lg font-bold">Fix the network</h2>
        <p className="mt-1 text-xs leading-relaxed text-teal-50">
          Something is broken. Choose what to check, and narrow it down.
        </p>
        <p className="mt-2 text-xs font-bold">
          {solved.length} of {STORIES.length} solved
        </p>
      </section>

      <ul className="space-y-2.5">
        {STORIES.map((story) => (
          <li key={story.id}>
            <button
              type="button"
              onClick={() => open(story.id)}
              className="bento-card flex w-full items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <span className="clay-badge flex h-10 w-10 shrink-0 items-center justify-center text-white">
                <Wrench className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900">{story.title}</span>
                <span className="block text-xs text-slate-600">{story.problem}</span>
              </span>
              {solved.includes(story.id) ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-teal-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Solved
                </span>
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
