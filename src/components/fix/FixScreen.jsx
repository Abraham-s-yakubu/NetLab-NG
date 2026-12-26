import { useCallback, useState } from 'react';
import { CheckCircle2, ChevronRight, Wrench } from 'lucide-react';
import StoryView from './StoryView.jsx';
import { useHistoryItem } from '../useHistoryItem.js';
import { STORIES, STORIES_KEY, cleanSolved } from '../../lib/stories.js';
import { readJson, writeJson } from '../../lib/storage.js';
import { BODY, FOCUS_RING, META, TITLE } from '../ui.js';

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
    <div className="mx-auto max-w-xl space-y-4">
      <div className="space-y-1">
        <h2 className={TITLE}>Fix the network</h2>
        <p className={BODY}>Something is broken. Choose what to check, and narrow it down.</p>
        <p className={META}>
          {solved.length} of {STORIES.length} solved
        </p>
      </div>

      <ul className="divide-y divide-line border-y border-line">
        {STORIES.map((story) => (
          <li key={story.id}>
            <button
              type="button"
              onClick={() => open(story.id)}
              className={`flex min-h-16 w-full items-center gap-3 rounded-control py-3 text-left ${FOCUS_RING}`}
            >
              <Wrench className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-snug">{story.title}</span>
                <span className={`block ${META}`}>{story.problem}</span>
              </span>
              {solved.includes(story.id) ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-brand-dark">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Solved
                </span>
              ) : (
                <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
