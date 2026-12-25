import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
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

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const PRIMARY = `clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-white focus-visible:ring-offset-2 ${FOCUS_RING}`;
const SECONDARY = `clay-pill inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-semibold text-slate-700 ${FOCUS_RING}`;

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

  const playAgain = () => {
    setSolved([]);
    setPlayed([]);
    setSlipped([]);
    setStep(0);
  };

  // Each step starts at its heading, for screen readers and short screens.
  useEffect(() => {
    headingRef.current?.focus();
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onExit} className={`${SECONDARY} shrink-0 whitespace-nowrap`}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All lessons
        </button>
        <select
          aria-label="Jump to lesson"
          value={lesson.id}
          onChange={(event) => onOpen(event.target.value)}
          className={`clay-pill min-h-11 min-w-0 flex-1 truncate px-3 text-xs font-semibold text-slate-700 sm:max-w-72 ${FOCUS_RING}`}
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

      <section className="bento-card p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {lessonNumber(lesson.id)} {lesson.title}
            {!finished &&
              (question
                ? ` · Question ${questionIndex + 1} of ${quiz.length}`
                : ` · Page ${step + 1} of ${cards.length}`)}
          </p>
          {/* Each bar is also a button that jumps to its page or question. */}
          <div className="flex">
            {Array.from({ length: total }, (_, index) => {
              const covered =
                index < cards.length ? index < step : solved.includes(index - cards.length);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setStep(index)}
                  aria-label={`Go to ${describeStep(lesson, index)}`}
                  aria-current={index === step ? 'step' : undefined}
                  className={`flex h-8 flex-1 items-center px-0.5 ${FOCUS_RING}`}
                >
                  <span
                    className={`w-full rounded-full ${index === step ? 'h-2.5 bg-teal-800' : covered ? 'h-1.5 bg-teal-600' : 'h-1.5 bg-slate-300'}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* A new key replays the entry motion and resets open words and answers. */}
        <div key={step} className="screen-enter space-y-4">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-base font-bold leading-snug text-slate-900 focus:outline-none"
          >
            {heading}
          </h2>

          {card && (
            <>
              {step === 0 && lesson.hook && (
                <p className="bento-card-sky px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed text-sky-900">
                  {lesson.hook}
                </p>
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
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className={gameAhead ? SECONDARY : PRIMARY}
                >
                  {gameAhead
                    ? 'Skip this game'
                    : step === cards.length - 1
                      ? 'Quick questions'
                      : 'Next'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {step > 0 && (
                  <button type="button" onClick={() => setStep(step - 1)} className={SECONDARY}>
                    Back
                  </button>
                )}
                {step < cards.length - 1 && !card.activity && (
                  <button
                    type="button"
                    onClick={() => setStep(cards.length)}
                    className={`min-h-11 rounded px-2 text-xs font-semibold text-slate-600 underline underline-offset-4 ${FOCUS_RING}`}
                  >
                    Skip to questions
                  </button>
                )}
              </div>
            </>
          )}

          {question && (
            <Quiz
              question={question}
              nextLabel={afterQuestion === total ? 'Finish lesson' : 'Next question'}
              onFirstTry={(right) => {
                recordResult(() => localStorage, lesson.id, right);
                if (!right && !solved.includes(questionIndex)) add(setSlipped, step);
              }}
              onSolve={() => add(setSolved, questionIndex)}
              onNext={() => setStep(afterQuestion)}
            />
          )}

          {finished && (
            <>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <Stars count={stars} big />
                <p className="text-xs font-semibold text-slate-700">
                  {stars === 3
                    ? 'Every game and question right first time!'
                    : missedGames
                      ? 'Play every game to earn more stars.'
                      : 'Play again and get everything first time for 3 stars.'}
                </p>
              </div>
              <div className="bento-card-mint px-3.5 py-3">
                <p className="text-xs font-bold text-teal-900">Remember</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-800">
                  {lesson.recap.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              {endsUnit && (
                <p className="text-xs font-semibold text-slate-700">
                  That is the last lesson of Unit {unitNumber}: {unit.title}.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {following && (
                  <button type="button" onClick={() => onOpen(following.id)} className={PRIMARY}>
                    Next: {following.title}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(lesson.tryIt.page, lesson.tryIt.item)}
                  className={following ? SECONDARY : PRIMARY}
                >
                  {lesson.tryIt.label}
                </button>
                {stars < 3 && (
                  <button type="button" onClick={playAgain} className={SECONDARY}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Play again
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
