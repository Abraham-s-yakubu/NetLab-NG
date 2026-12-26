import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import PartStrip from './PartStrip.jsx';
import { buzz, celebrate } from '../../lib/motion.js';
import { recordResult } from '../../lib/results.js';
import { marksAfter } from '../../lib/stories.js';
import { BODY, HEADING, LINK, OUTLINE, PRIMARY, FOCUS_RING } from '../ui.js';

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
              className={`flex min-h-12 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[15px] font-semibold ${FOCUS_RING} ${
                !chosen
                  ? 'choice'
                  : choice.good
                    ? 'pop-in rounded-control border-2 border-brand bg-brand-tint text-brand-dark'
                    : 'rounded-control border-2 border-amber-500 bg-amber-50 text-amber-900'
              }`}
            >
              {choice.label}
              {chosen &&
                (choice.good ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand" aria-label="Good step" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-label="Not this one" />
                ))}
            </button>
            <p role="status" className={chosen ? 'px-1 text-[13px] leading-relaxed' : 'sr-only'}>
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
    <div className="mx-auto max-w-xl space-y-4">
      <button type="button" onClick={onExit} className={LINK}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All problems
      </button>

      <p className="text-[17px] font-semibold leading-relaxed">{story.problem}</p>
      <div className="border-y border-line py-3">
        <PartStrip device={story.device} marks={marks} />
      </div>

      <div key={stageIndex} className="screen-enter space-y-3">
        <h2 ref={headingRef} tabIndex={-1} className={`${HEADING} focus:outline-none`}>
          {finished ? 'Problem solved' : stage.prompt}
        </h2>

        {finished ? (
          <>
            <dl className={`space-y-2 ${BODY}`}>
              <div>
                <dt className="font-bold">Cause</dt>
                <dd>{story.cause}</dd>
              </div>
              <div>
                <dt className="font-bold">Fix</dt>
                <dd>{story.fix}</dd>
              </div>
            </dl>
            <p className={`panel-tint px-4 py-3 ${BODY}`}>
              <strong className="text-brand-dark">Remember: </strong>
              {story.takeaway}
            </p>
            <div className="flex flex-wrap gap-2">
              {following && (
                <button
                  type="button"
                  onClick={() => onOpen(following.id)}
                  className={`${PRIMARY} flex-1`}
                >
                  Next problem
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className={following ? OUTLINE : `${PRIMARY} flex-1`}
              >
                Back to the list
              </button>
            </div>
          </>
        ) : (
          <>
            <Checks choices={stage.choices} tried={tried} onTry={tryChoice} />
            {solvedStage && (
              <button type="button" onClick={advance} className={`${PRIMARY} w-full`}>
                {stageIndex === story.stages.length - 1 ? 'See the answer' : 'Next step'}
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
