import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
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
import { expandFrom } from '../../lib/motion.js';
import { FOCUS_RING } from '../ui.js';

const storage = () => localStorage;

export default function LearnScreen({ onNavigate, onFocusMode }) {
  const [done, setDone] = useState(() => cleanProgress(readJson(storage, DONE_KEY, [])));
  const [stars, setStars] = useState(() => cleanStars(readJson(storage, STARS_KEY, {})));
  const { openId, open, replace, close } = useHistoryItem('lesson', LESSONS, 'lessons');

  const [places, setPlaces] = useState(() => cleanPlaces(readJson(storage, PLACE_KEY, {})));

  // Units the learner has opened or closed by hand.
  const [toggled, setToggled] = useState({});

  // The shell gets out of the way while a lesson is open.
  useLayoutEffect(() => {
    onFocusMode(Boolean(openId));
    return () => onFocusMode(false);
  }, [openId, onFocusMode]);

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

  const openFrom = (event, id) =>
    expandFrom(event.currentTarget, () => flushSync(() => open(id)));

  const row = (lesson) => {
    const finished = done.includes(lesson.id);
    const place = places[lesson.id];
    const isCurrent = lesson === current;
    let dot = 'border-edge bg-page text-muted';
    if (finished) dot = 'border-brand bg-brand-tint text-brand-dark';
    if (isCurrent) dot = 'border-brand bg-brand text-white';
    return (
      <li key={lesson.id}>
        <button
          type="button"
          onClick={(event) => openFrom(event, lesson.id)}
          className={`flex min-h-16 w-full items-center gap-3.5 rounded-control py-2 text-left ${FOCUS_RING}`}
        >
          <span
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-[13px] font-bold ${dot}`}
          >
            {lessonNumber(lesson.id)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold leading-snug">{lesson.title}</span>
            <span className="block text-[13px] leading-snug text-muted">
              {place ? `Continue at ${describeStep(lesson, place.step)}` : lesson.summary}
            </span>
          </span>
          {finished && stars[lesson.id] ? (
            <Stars count={stars[lesson.id]} />
          ) : finished ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-brand-dark">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Done
            </span>
          ) : (
            isCurrent && (
              <span className="shrink-0 text-[13px] font-bold text-brand">
                {done.length || place ? 'Next' : 'Start'}
              </span>
            )
          )}
        </button>
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-[22px] font-bold leading-tight">Networking from the start</h2>
      <p className="mt-1 text-[13px] text-muted">
        {done.length} of {LESSONS.length} lessons done · {totalStars(stars)} of {LESSONS.length * 3}{' '}
        stars
      </p>
      <progress
        className="course-bar mt-2"
        aria-label="Lessons done"
        value={done.length}
        max={LESSONS.length}
      />
      {current && (
        <button
          type="button"
          onClick={(event) => openFrom(event, current.id)}
          className={`btn-solid mt-4 flex min-h-[3.25rem] w-full items-center justify-center gap-2 text-[15px] font-bold text-white focus-visible:ring-offset-2 ${FOCUS_RING}`}
        >
          {halfway ? 'Continue' : 'Start'} lesson {lessonNumber(current.id)}
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      )}

      <ol className="mt-3 divide-y divide-line">
        {UNITS.map((unit, index) => {
          const count = unit.lessons.filter((lesson) => done.includes(lesson.id)).length;
          const expanded = toggled[unit.id] ?? unit === unitOf((current ?? LESSONS[0]).id);
          const listId = `unit-${unit.id}`;
          return (
            <li key={unit.id} className="py-1.5">
              <h3>
                <button
                  type="button"
                  onClick={() => setToggled({ ...toggled, [unit.id]: !expanded })}
                  aria-expanded={expanded}
                  aria-controls={listId}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-control py-2 text-left ${FOCUS_RING}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-bold leading-snug">
                      Unit {index + 1}: {unit.title}
                    </span>
                    <span className="block text-[13px] font-normal text-muted">
                      {count} of {unit.lessons.length} done
                    </span>
                  </span>
                  {count === unit.lessons.length && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-brand-dark">
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                      Complete
                    </span>
                  )}
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted ${expanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div id={listId} hidden={!expanded}>
                <p className="pb-1 text-[13px] leading-relaxed text-muted">{unit.goal}</p>
                <ol className="path">{unit.lessons.map(row)}</ol>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={() => onNavigate('resources')}
        className={`flex min-h-16 w-full items-center gap-3 border-y border-line py-2 text-left ${FOCUS_RING}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold">Want to go further?</span>
          <span className="block text-[13px] text-muted">Free videos, practice sites and books</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
      </button>

      <p className="mt-3 text-center text-[13px] text-muted">
        Progress saves on this phone.{' '}
        <button
          type="button"
          onClick={() => onNavigate('progress', { backup: true })}
          className={`min-h-11 rounded font-semibold text-brand-dark underline underline-offset-4 ${FOCUS_RING}`}
        >
          Back it up
        </button>
      </p>
    </div>
  );
}
