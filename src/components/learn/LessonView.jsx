import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Explain from './Explain.jsx';
import Picture from './Picture.jsx';
import Quiz from './Quiz.jsx';
import { celebrate } from '../../lib/motion.js';

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const PRIMARY = `clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-white focus-visible:ring-offset-2 ${FOCUS_RING}`;
const SECONDARY = `clay-pill inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-semibold text-slate-700 ${FOCUS_RING}`;

/** One lesson: its cards, then its questions, then a finish screen. */
export default function LessonView({ lesson, following, onFinish, onExit, onOpen, onNavigate }) {
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const { cards, quiz } = lesson;
  const total = cards.length + quiz.length;
  const card = cards[step];
  const question = quiz[step - cards.length];
  const finished = step === total;

  // Each step starts at its heading, for screen readers and short screens.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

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
      <button type="button" onClick={onExit} className={SECONDARY}>
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All lessons
      </button>

      <section className="bento-card p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {lesson.title}
            {!finished &&
              (question
                ? ` · Question ${step - cards.length + 1} of ${quiz.length}`
                : ` · Page ${step + 1} of ${cards.length}`)}
          </p>
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: total }, (_, index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${index < step ? 'bg-teal-600' : 'bg-slate-200'}`}
              />
            ))}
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
              </div>
            </>
          )}

          {question && (
            <Quiz
              question={question}
              nextLabel={step === total - 1 ? 'Finish lesson' : 'Next question'}
              onNext={() => setStep(step + 1)}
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
