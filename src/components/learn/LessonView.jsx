import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, RotateCcw, X } from 'lucide-react';
import Activity from './Activity.jsx';
import Explain from './Explain.jsx';
import Picture from './Picture.jsx';
import Quiz from './Quiz.jsx';
import Stars from './Stars.jsx';
import { activitySteps, starsFor } from '../../lib/activities.js';
import { UNITS, lessonNumber, unitOf } from '../../lib/lessons.js';
import { recordResult } from '../../lib/results.js';
import { describeStep, lessonLength, stepAfterQuestion } from '../../lib/lessonPlace.js';
import { celebrate } from '../../lib/motion.js';

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand';
const BUTTON = `inline-flex min-h-[3.25rem] items-center justify-center gap-2 text-[15px] font-bold ${FOCUS_RING}`;
const PRIMARY = `btn-solid ${BUTTON} min-w-0 flex-1 px-4 text-white focus-visible:ring-offset-2`;
const OUTLINE = `btn-outline ${BUTTON} px-5 text-brand-dark`;
const LINK = `inline-flex min-h-11 items-center gap-1.5 rounded px-2 text-[13px] font-semibold text-muted underline underline-offset-4 ${FOCUS_RING}`;

/**
 * One lesson: its pages and games, then its questions, then a finish screen with
 * stars. `start` is where the learner left off, if anywhere.
 */
export default function LessonView({
  lesson,
  following,
  start,
  onPlace,
  onFinish,
  onExit,
  onOpen,
  onNavigate
}) {
  const [step, setStep] = useState(start?.step ?? 0);
  const [solved, setSolved] = useState(start?.solved ?? []);
  const [played, setPlayed] = useState(start?.played ?? []);
  const [slipped, setSlipped] = useState(start?.slipped ?? []);
  // Whether the question on screen has been answered since it was opened.
  const [answered, setAnswered] = useState(false);
  const headingRef = useRef(null);
  const { cards, quiz } = lesson;
  const total = lessonLength(lesson);
  const card = cards[step];
  const questionIndex = step - cards.length;
  const question = quiz[questionIndex];
  const afterQuestion = question ? stepAfterQuestion(lesson, questionIndex, solved) : null;
  const finished = step === total;
  const unit = unitOf(lesson.id);
  const unitNumber = UNITS.indexOf(unit) + 1;
  const endsUnit = unit.lessons.at(-1) === lesson;
  const stars = finished ? starsFor(lesson, { played, slipped }) : 0;
  const missedGames = activitySteps(lesson).some((number) => !played.includes(number));
  const gameAhead = card?.activity && !played.includes(step);

  const add = (set, value) => set((previous) => [...new Set([...previous, value])]);

  const goTo = (next) => {
    setAnswered(false);
    setStep(next);
  };

  const playAgain = () => {
    setSolved([]);
    setPlayed([]);
    setSlipped([]);
    goTo(0);
  };

  // Each step starts at the top, with its heading read out to screen readers.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (!finished) onPlace(lesson.id, { step, solved, played, slipped });
  }, [finished, lesson.id, step, solved, played, slipped, onPlace]);

  useEffect(() => {
    if (!finished) return undefined;
    onFinish(lesson.id, stars);
    return celebrate({ text: 'Lesson done!', big: true });
  }, [finished, lesson.id, stars, onFinish]);

  let heading = 'Lesson done';
  if (card) heading = card.heading;
  if (question) heading = question.prompt;

  const back = step > 0 && (
    <button type="button" onClick={() => goTo(step - 1)} className={OUTLINE}>
      Back
    </button>
  );

  let actions;
  if (card) {
    actions = (
      <>
        {step < cards.length - 1 && !card.activity && (
          <div className="flex justify-center">
            <button type="button" onClick={() => goTo(cards.length)} className={LINK}>
              Skip to questions
            </button>
          </div>
        )}
        <div className="flex gap-2">
          {back}
          <button
            type="button"
            onClick={() => goTo(step + 1)}
            className={gameAhead ? `${OUTLINE} min-w-0 flex-1` : PRIMARY}
          >
            {gameAhead ? 'Skip this game' : step === cards.length - 1 ? 'Quick questions' : 'Next'}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </>
    );
  } else if (question) {
    actions = (
      <div className="flex gap-2">
        {back}
        {answered ? (
          <button type="button" onClick={() => goTo(afterQuestion)} className={PRIMARY}>
            {afterQuestion === total ? 'Finish lesson' : 'Next question'}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            disabled
            className={`${BUTTON} min-w-0 flex-1 rounded-control bg-line px-4 text-muted`}
          >
            Choose an answer
          </button>
        )}
      </div>
    );
  } else {
    const tryIt = () => onNavigate(lesson.tryIt.page, lesson.tryIt.item);
    actions = (
      <>
        <div className="flex flex-wrap justify-center gap-x-3">
          {following && (
            <button type="button" onClick={tryIt} className={LINK}>
              {lesson.tryIt.label}
            </button>
          )}
          {stars < 3 && (
            <button type="button" onClick={playAgain} className={LINK}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Play again
            </button>
          )}
        </div>
        <div className="flex">
          <button
            type="button"
            onClick={following ? () => onOpen(following.id) : tryIt}
            className={PRIMARY}
          >
            {following ? 'Next lesson' : lesson.tryIt.label}
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="page-top sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-xl items-center gap-1 px-2 pb-1">
          <button
            type="button"
            onClick={onExit}
            aria-label="All lessons"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-control ${FOCUS_RING}`}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
          {/* Each bar is also a button that jumps to its page or question. */}
          <div className="flex min-w-0 flex-1">
            {Array.from({ length: total }, (_, index) => {
              const covered =
                index < cards.length ? index < step : solved.includes(index - cards.length);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to ${describeStep(lesson, index)}`}
                  aria-current={index === step ? 'step' : undefined}
                  className={`flex h-11 flex-1 items-center px-0.5 ${FOCUS_RING}`}
                >
                  <span
                    className={`w-full rounded-full ${index === step ? 'h-2.5 bg-brand-dark' : covered ? 'h-1.5 bg-brand' : 'h-1.5 bg-line'}`}
                  />
                </button>
              );
            })}
          </div>
          <p className="shrink-0 px-2 text-[13px] font-semibold text-muted">
            {finished ? 'Done' : `${step + 1} of ${total}`}
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-xl flex-1 px-4 pb-6 pt-2">
        {/* The lesson's name doubles as the way to jump to another one. */}
        <div className="relative inline-flex min-h-11 max-w-full items-center gap-1.5 rounded text-[13px] font-semibold text-muted focus-within:ring-2 focus-within:ring-brand">
          <span aria-hidden="true" className="truncate">
            Lesson {lessonNumber(lesson.id)}: {lesson.title}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          <select
            aria-label="Jump to lesson"
            value={lesson.id}
            onChange={(event) => onOpen(event.target.value)}
            className="absolute inset-0 w-full cursor-pointer text-base text-ink opacity-0"
          >
            {UNITS.map((group, index) => (
              <optgroup key={group.id} label={`Unit ${index + 1}: ${group.title}`}>
                {group.lessons.map((item) => (
                  <option key={item.id} value={item.id}>
                    {lessonNumber(item.id)} {item.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* A new key replays the entry motion and resets open words and answers. */}
        {/* A full IPv6 address has no spaces, so it may break anywhere. */}
        <div key={step} className="screen-enter space-y-4 [overflow-wrap:anywhere]">
          {question && (
            <p className="-mb-2 text-[13px] font-semibold text-brand">
              Question {questionIndex + 1} of {quiz.length}
            </p>
          )}
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-[22px] font-bold leading-snug focus:outline-none"
          >
            {heading}
          </h2>

          {card && (
            <>
              {step === 0 && lesson.hook && (
                <p className="text-[17px] leading-relaxed text-muted">{lesson.hook}</p>
              )}
              {card.activity ? (
                <Activity
                  activity={card.activity}
                  onSlip={() => {
                    if (!played.includes(step)) add(setSlipped, step);
                  }}
                  onDone={() => add(setPlayed, step)}
                />
              ) : (
                <>
                  {card.picture && <Picture picture={card.picture} />}
                  <Explain text={card.text} />
                </>
              )}
            </>
          )}

          {question && (
            <Quiz
              question={question}
              onFirstTry={(right) => {
                recordResult(() => localStorage, lesson.id, right);
                if (!right && !solved.includes(questionIndex)) add(setSlipped, step);
              }}
              onSolve={() => {
                add(setSolved, questionIndex);
                setAnswered(true);
              }}
            />
          )}

          {finished && (
            <>
              <div className="flex flex-col items-center gap-2 py-2 text-center">
                <Stars count={stars} big />
                <p className="text-[15px] font-semibold">
                  {stars === 3
                    ? 'Every game and question right first time!'
                    : missedGames
                      ? 'Play every game to earn more stars.'
                      : 'Play again and get everything first time for 3 stars.'}
                </p>
              </div>
              <div className="panel-tint px-4 py-3">
                <p className="text-[13px] font-bold text-brand-dark">Remember</p>
                <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[15px] leading-relaxed">
                  {lesson.recap.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              {endsUnit && (
                <p className="text-[13px] font-semibold text-muted">
                  That is the last lesson of Unit {unitNumber}: {unit.title}.
                </p>
              )}
              {following && (
                <p className="text-[13px] text-muted">
                  Up next: {lessonNumber(following.id)} {following.title}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="dock sticky bottom-0 z-20 border-t border-line bg-white pt-3">
        <div className="mx-auto max-w-xl space-y-1 px-4">{actions}</div>
      </div>
    </div>
  );
}
