import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight, Trophy } from 'lucide-react';
import LessonView from './LessonView.jsx';
import Stars from './Stars.jsx';
import { useHistoryItem } from '../useHistoryItem.js';
import {
  LESSONS,
  UNITS,
  cleanProgress,
  lessonNumber,
  nextLesson,
  unitOf
} from '../../lib/lessons.js';
import {
  DONE_KEY,
  PLACE_KEY,
  cleanPlaces,
  describeStep
} from '../../lib/lessonPlace.js';
import { STARS_KEY, cleanStars, mergeStars, totalStars } from '../../lib/stars.js';
import { readJson, writeJson } from '../../lib/storage.js';

const storage = () => localStorage;
const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

export default function LearnScreen({ onNavigate }) {
  const [done, setDone] = useState(() => cleanProgress(readJson(storage, DONE_KEY, [])));
  const [stars, setStars] = useState(() => cleanStars(readJson(storage, STARS_KEY, {})));
  const { openId, open, replace, close } = useHistoryItem('lesson', LESSONS, 'lessons');

  const [places, setPlaces] = useState(() => cleanPlaces(readJson(storage, PLACE_KEY, {})));

  // Units the learner has opened or closed by hand.
  const [toggled, setToggled] = useState({});

  // The unit of any lesson read is showing on the way back.
  useEffect(() => {
    if (!openId) return;
    setToggled((previous) => ({ ...previous, [unitOf(openId).id]: true }));
  }, [openId]);

  const savePlace = useCallback((id, place) => {
    setPlaces((previous) => {
      const next = cleanPlaces({ ...previous, [id]: place });
      writeJson(storage, PLACE_KEY, next);
      return next;
    });
  }, []);

  const finish = useCallback((id, earned) => {
    setStars((previous) => {
      const next = mergeStars(previous, { [id]: earned });
      writeJson(storage, STARS_KEY, next);
      return next;
    });
    setDone((previous) => {
      const next = cleanProgress([...previous, id]);
      writeJson(storage, DONE_KEY, next);
      return next;
    });
    // A finished lesson starts from the top next time.
    savePlace(id, null);
  }, [savePlace]);

  const index = LESSONS.findIndex((lesson) => lesson.id === openId);
  if (index >= 0) {
    return (
      <LessonView
        key={openId}
        lesson={LESSONS[index]}
        following={LESSONS[index + 1]}
        start={places[openId]}
        onPlace={savePlace}
        onFinish={finish}
        onExit={close}
        onOpen={replace}
        onNavigate={onNavigate}
      />
    );
  }

  const upNext = nextLesson(done);
  const halfway = LESSONS.find((lesson) => places[lesson.id]);
  // The one lesson to carry on with.
  const current = halfway ?? upNext;

  const row = (lesson) => {
    const finished = done.includes(lesson.id);
    const place = places[lesson.id];
    return (
      <li key={lesson.id}>
        <button
          type="button"
          onClick={() => open(lesson.id)}
          className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-1 py-2 text-left ${FOCUS_RING}`}
        >
          <span className="w-7 shrink-0 font-mono text-xs font-bold text-teal-800">
            {lessonNumber(lesson.id)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-slate-900">{lesson.title}</span>
            <span className="block text-[11px] leading-snug text-slate-600">
              {place ? `Continue at ${describeStep(lesson, place.step)}` : lesson.summary}
            </span>
          </span>
          {finished && stars[lesson.id] ? (
            <Stars count={stars[lesson.id]} />
          ) : finished ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-teal-800">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Done
            </span>
          ) : lesson === current ? (
            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
              {done.length || place ? 'Next' : 'Start'}
            </span>
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          )}
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-3">
      <section className="bento-hero p-4 sm:p-5 text-white">
        <h2 className="text-lg font-bold">New to networking? Start here.</h2>
        <p className="mt-1 text-xs leading-relaxed text-teal-50">
          Short lessons with games, in plain English. Earn up to 3 stars in each.
        </p>
        <p className="mt-2 text-xs font-bold">
          {done.length} of {LESSONS.length} lessons done · {totalStars(stars)} of {LESSONS.length * 3}{' '}
          stars
        </p>
        {current && (
          <button
            type="button"
            onClick={() => open(current.id)}
            className="clay-pill mt-3 inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {halfway ? 'Continue' : 'Start'} lesson {lessonNumber(current.id)}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </section>

      <ol className="space-y-2.5">
        {UNITS.map((unit, index) => {
          const count = unit.lessons.filter((lesson) => done.includes(lesson.id)).length;
          const expanded = toggled[unit.id] ?? unit === unitOf((current ?? LESSONS[0]).id);
          const listId = `unit-${unit.id}`;
          return (
            <li key={unit.id} className="bento-card px-3 py-1">
              <h3>
                <button
                  type="button"
                  onClick={() => setToggled({ ...toggled, [unit.id]: !expanded })}
                  aria-expanded={expanded}
                  aria-controls={listId}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-xl py-2 text-left ${FOCUS_RING}`}
                >
                  <span className="clay-badge flex h-10 w-10 shrink-0 items-center justify-center font-bold text-white">
                    {count === unit.lessons.length ? (
                      <Trophy className="h-5 w-5" aria-label={`Unit ${index + 1} complete`} />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-900">{unit.title}</span>
                    <span className="block text-[11px] font-normal leading-snug text-slate-600">
                      {count} of {unit.lessons.length} done
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 ${expanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div id={listId} hidden={!expanded} className="border-t border-slate-100 pb-1">
                <p className="pt-2 text-[11px] leading-relaxed text-slate-600">{unit.goal}</p>
                <ol className="divide-y divide-slate-100">{unit.lessons.map(row)}</ol>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => onNavigate('resources')}
        className={`bento-card flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left ${FOCUS_RING}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-900">Want to go further?</span>
          <span className="block text-[11px] text-slate-600">
            Free videos, practice sites and books
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      </button>

      <p className="text-center text-xs text-slate-600">
        Progress saves on this phone.{' '}
        <button
          type="button"
          onClick={() => onNavigate('progress', { backup: true })}
          className="min-h-11 rounded font-semibold text-teal-800 underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          Back it up
        </button>
      </p>
    </div>
  );
}
