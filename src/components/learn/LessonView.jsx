import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Explain from './Explain.jsx';
import Picture from './Picture.jsx';
import Quiz from './Quiz.jsx';
import { LESSONS } from '../../lib/lessons.js';
import { recordResult } from '../../lib/results.js';
import { describeStep, lessonLength, stepAfterQuestion } from '../../lib/lessonPlace.js';
import { celebrate } from '../../lib/motion.js';

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const PRIMARY = `clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-white focus-visible:ring-offset-2 ${FOCUS_RING}`;
const SECONDARY = `clay-pill inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-semibold text-slate-700 ${FOCUS_RING}`;

/**
 * One lesson: its cards, then its questions, then a finish screen. `start` is
 * where the learner left off, if anywhere.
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
  const headingRef = useRef(null);
  const { cards, quiz } = lesson;
  const total = lessonLength(lesson);
  const card = cards[step];
  const questionIndex = step - cards.length;
  const question = quiz[questionIndex];
  const afterQuestion = question ? stepAfterQuestion(lesson, questionIndex, solved) : null;
  const finished = step === total;

  // Each step starts at its heading, for screen readers and short screens.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!finished) onPlace(lesson.id, { step, solved });
  }, [finished, lesson.id, step, solved, onPlace]);

  useEffect(() => {
    if (!finished) return undefined;
    onFinish(lesson.id);
    return celebrate({ text: 'Lesson done!', big: true });
  }, [finished, lesson.id, onFinish]);

  let heading = 'Lesson done';
  if (card) heading = card.heading;
  if (question) heading = question.prompt;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onExit} className={SECONDARY}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All lessons
        </button>
        <select
          aria-label="Jump to lesson"
          value={lesson.id}
          onChange={(event) => onOpen(event.target.value)}
          className={`clay-pill min-h-11 min-w-0 px-3 text-xs font-semibold text-slate-700 ${FOCUS_RING}`}
        >
          {LESSONS.map((item, index) => (
            <option key={item.id} value={item.id}>
              {index + 1}. {item.title}
            </option>
          ))}
        </select>
      </div>

      <section className="bento-card p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {lesson.title}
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
              {card.picture && <Picture picture={card.picture} />}
              <Explain text={card.text} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setStep(step + 1)} className={PRIMARY}>
                  {step === cards.length - 1 ? 'Quick questions' : 'Next'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {step > 0 && (
                  <button type="button" onClick={() => setStep(step - 1)} className={SECONDARY}>
                    Back
                  </button>
                )}
                {step < cards.length - 1 && (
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
              onFirstTry={(right) => recordResult(() => localStorage, lesson.id, right)}
              onSolve={() =>
                setSolved((previous) => [...new Set([...previous, questionIndex])])
              }
              onNext={() => setStep(afterQuestion)}
            />
          )}

          {finished && (
            <>
              <p className="text-sm leading-relaxed text-slate-800">
                You finished “{lesson.title}”. Now see it working in one of the tools.
              </p>
              <div className="flex flex-wrap gap-2">
                {following && (
                  <button type="button" onClick={() => onOpen(following.id)} className={PRIMARY}>
                    Next: {following.title}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(lesson.tryIt.page)}
                  className={following ? SECONDARY : PRIMARY}
                >
                  {lesson.tryIt.label}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
