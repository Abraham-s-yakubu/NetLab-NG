import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import PartStrip from './PartStrip.jsx';
import { buzz, celebrate } from '../../lib/motion.js';
import { recordResult } from '../../lib/results.js';
import { marksAfter } from '../../lib/stories.js';

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';
const PRIMARY = `clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-white focus-visible:ring-offset-2 ${FOCUS_RING}`;
const SECONDARY = `clay-pill inline-flex min-h-11 items-center gap-1.5 px-4 text-xs font-semibold text-slate-700 ${FOCUS_RING}`;

/**
 * The checks on offer at one stage. Each tried one says why it helps or not.
 * Give it a new `key` for each stage.
 */
function Checks({ choices, tried, onTry }) {
  return (
    <ul className="space-y-2">
      {choices.map((choice, index) => {
        const chosen = tried.includes(index);
        return (
          <li key={choice.label} className="space-y-1.5">
            <button
              type="button"
              onClick={() => onTry(index)}
              aria-expanded={chosen}
              className={`flex min-h-12 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-semibold ${FOCUS_RING} ${
                !chosen
                  ? 'clay-control text-slate-800'
                  : choice.good
                    ? 'pop-in rounded-2xl border-2 border-teal-600 bg-teal-50 text-teal-900'
                    : 'rounded-2xl border-2 border-amber-500 bg-amber-50 text-amber-900'
              }`}
            >
              {choice.label}
              {chosen &&
                (choice.good ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-label="Good step" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-label="Not this one" />
                ))}
            </button>
            <p role="status" className={chosen ? 'px-2 text-xs leading-relaxed text-slate-700' : 'sr-only'}>
              {chosen ? choice.why : ''}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export default function StoryView({ story, following, onSolve, onExit, onOpen }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [tried, setTried] = useState([]);
  const headingRef = useRef(null);
  const stage = story.stages[stageIndex];
  const finished = !stage;
  const solvedStage = !finished && tried.some((index) => stage.choices[index].good);
  const marks = marksAfter(story, stageIndex + (solvedStage ? 1 : 0));

  useEffect(() => {
    headingRef.current?.focus();
  }, [stageIndex]);

  useEffect(() => {
    if (!finished) return undefined;
    onSolve(story.id);
    return celebrate({ text: 'Fixed it!', big: true });
  }, [finished, story.id, onSolve]);

  const tryChoice = (index) => {
    if (tried.includes(index)) return;
    if (!tried.length) {
      recordResult(() => localStorage, 'troubleshooting', Boolean(stage.choices[index].good));
    }
    setTried([...tried, index]);
    if (!solvedStage) buzz(stage.choices[index].good ? 30 : [40, 60, 40]);
  };

  const advance = () => {
    setStageIndex(stageIndex + 1);
    setTried([]);
  };

  return (
    <div className="space-y-3">
      <button type="button" onClick={onExit} className={SECONDARY}>
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All problems
      </button>

      <section className="bento-card p-4 space-y-4">
        <p className="bento-card-amber px-3 py-2 text-[13px] font-semibold leading-relaxed text-slate-900">
          {story.problem}
        </p>
        <PartStrip device={story.device} marks={marks} />

        <div key={stageIndex} className="screen-enter space-y-3">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-base font-bold leading-snug text-slate-900 focus:outline-none"
          >
            {finished ? 'Problem solved' : stage.prompt}
          </h2>

          {finished ? (
            <>
              <dl className="space-y-2 text-[13px] leading-relaxed text-slate-800">
                <div>
                  <dt className="font-bold text-slate-900">Cause</dt>
                  <dd>{story.cause}</dd>
                </div>
                <div>
                  <dt className="font-bold text-slate-900">Fix</dt>
                  <dd>{story.fix}</dd>
                </div>
              </dl>
              <p className="bento-card-mint px-3 py-2 text-xs leading-relaxed text-slate-800">
                <strong className="text-teal-900">Remember: </strong>
                {story.takeaway}
              </p>
              <div className="flex flex-wrap gap-2">
                {following && (
                  <button type="button" onClick={() => onOpen(following.id)} className={PRIMARY}>
                    Next problem
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={onExit} className={following ? SECONDARY : PRIMARY}>
                  Back to the list
                </button>
              </div>
            </>
          ) : (
            <>
              <Checks choices={stage.choices} tried={tried} onTry={tryChoice} />
              {solvedStage && (
                <button type="button" onClick={advance} className={PRIMARY}>
                  {stageIndex === story.stages.length - 1 ? 'See the answer' : 'Next step'}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
