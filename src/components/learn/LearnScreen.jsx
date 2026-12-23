import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import LessonView from './LessonView.jsx';
import { LESSONS, cleanProgress, nextLesson } from '../../lib/lessons.js';
import { readJson, writeJson } from '../../lib/storage.js';

const PROGRESS_KEY = 'netlab-lessons-v1';
const storage = () => localStorage;

/** The open lesson is noted in history, so the phone's back button closes it. */
function lessonInHistory() {
  const id = window.history.state?.lesson;
  return LESSONS.some((lesson) => lesson.id === id) ? id : null;
}

export default function LearnScreen({ onNavigate }) {
  const [done, setDone] = useState(() => cleanProgress(readJson(storage, PROGRESS_KEY, [])));
  const [openId, setOpenId] = useState(lessonInHistory);

  useEffect(() => {
    const onHistory = () => setOpenId(lessonInHistory());
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  }, []);

  const openLesson = (id) => {
    window.history.pushState({ lesson: id }, '', '#lessons');
    setOpenId(id);
  };

  // Moving to the next lesson replaces this one, so back still leads to the list.
  const openFollowing = (id) => {
    window.history.replaceState({ lesson: id }, '', '#lessons');
    setOpenId(id);
  };

  const finish = useCallback((id) => {
    setDone((previous) => {
      const next = cleanProgress([...previous, id]);
      writeJson(storage, PROGRESS_KEY, next);
      return next;
    });
  }, []);

  const index = LESSONS.findIndex((lesson) => lesson.id === openId);
  if (index >= 0) {
    return (
      <LessonView
        key={openId}
        lesson={LESSONS[index]}
        following={LESSONS[index + 1]}
        onFinish={finish}
        onExit={() => window.history.back()}
        onOpen={openFollowing}
        onNavigate={onNavigate}
      />
    );
  }

  const upNext = nextLesson(done);

  return (
    <div className="space-y-3">
      <section className="bento-hero p-4 sm:p-5 text-white">
        <h2 className="text-lg font-bold">New to networking? Start here.</h2>
        <p className="mt-1 text-xs leading-relaxed text-teal-50">
          Short lessons in plain English. Tap any underlined word to see what it means.
        </p>
        <p className="mt-2 text-xs font-bold">
          {done.length} of {LESSONS.length} lessons done
        </p>
      </section>

      <ol className="space-y-2.5">
        {LESSONS.map((lesson, number) => {
          const finished = done.includes(lesson.id);
          return (
            <li key={lesson.id}>
              <button
                type="button"
                onClick={() => openLesson(lesson.id)}
                className="bento-card flex w-full items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <span className="clay-badge flex h-10 w-10 shrink-0 items-center justify-center font-bold text-white">
                  {number + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-slate-900">{lesson.title}</span>
                  <span className="block text-xs text-slate-600">{lesson.summary}</span>
                </span>
                {finished ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-teal-800">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Done
                  </span>
                ) : lesson === upNext ? (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                    {done.length ? 'Next' : 'Start'}
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
