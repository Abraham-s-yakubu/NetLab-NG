import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RefreshCw, XCircle } from 'lucide-react';
import { checkAnswer, hasAnswer } from '../../lib/practice.js';
import { BODY, FIELD, FOCUS_RING, HEADING, LABEL, OUTLINE, PRIMARY } from '../ui.js';

/**
 * One question and its answer boxes. Give it a new `key` for each question so the
 * boxes start empty. `onSkip` is optional.
 */
export default function QuestionCard({ question, result, onAnswer, onNext, onSkip }) {
  const [inputValue, setInputValue] = useState('');
  const [vlsmInputs, setVlsmInputs] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [needsAnswer, setNeedsAnswer] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (result) {
      onNext();
      return;
    }

    const payload = question.kind === 'vlsm' ? vlsmInputs : inputValue;
    if (!hasAnswer(question, payload)) {
      setNeedsAnswer(true);
      return;
    }
    onAnswer(checkAnswer(question, payload));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-brand">{question.topic}</p>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          aria-expanded={showHint}
          className={`btn-outline inline-flex min-h-11 items-center gap-1.5 px-3 text-[13px] font-semibold ${FOCUS_RING}`}
        >
          <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
          {showHint ? 'Hide Hint' : 'Hint'}
        </button>
      </div>

      <p className={HEADING}>{question.prompt}</p>

      {showHint && (
        <p className={`panel-tint px-4 py-3 ${BODY}`}>
          <strong className="text-brand-dark">Hint: </strong>
          {question.hint}
        </p>
      )}

      {question.kind === 'vlsm' ? (
        <div className="space-y-2.5">
          {question.requirements.map((req) => {
            const detail = result?.details?.find((d) => d.name === req.name);
            return (
              <div
                key={req.name}
                className={`flex flex-col gap-2 border-t border-line pt-2 sm:flex-row sm:items-center sm:justify-between ${
                  detail ? (detail.correct ? 'text-brand-dark' : 'text-amber-900') : ''
                }`}
              >
                <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
                  <span className="truncate text-[15px] font-bold">
                    {req.name}
                  </span>
                  <span className="shrink-0 font-mono text-[13px] text-muted">
                    {req.hosts} hosts
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:w-56">
                  <input
                    type="text"
                    spellCheck="false"
                    autoComplete="off"
                    aria-label={`CIDR block for ${req.name}`}
                    placeholder={`e.g. ${question.vlsm.base.network}/26`}
                    value={vlsmInputs[req.name] ?? ''}
                    onChange={(e) => {
                      setVlsmInputs((prev) => ({
                        ...prev,
                        [req.name]: e.target.value
                      }));
                      setNeedsAnswer(false);
                    }}
                    disabled={Boolean(result)}
                    className={FIELD}
                  />
                  {detail &&
                    (detail.correct ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div>
          <label htmlFor="practice-answer-input" className={LABEL}>
            Your Answer
          </label>
          <input
            id="practice-answer-input"
            type="text"
            spellCheck="false"
            autoComplete="off"
            placeholder={question.placeholder}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setNeedsAnswer(false);
            }}
            disabled={Boolean(result)}
            className={FIELD}
          />
        </div>
      )}

      {needsAnswer && (
        <p role="alert" className="text-[13px] font-semibold text-amber-800">
          Type an answer first, or skip the question.
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" className={`${PRIMARY} min-w-0 flex-1`}>
          {result ? 'Next Question' : 'Check Answer'}
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>

        {/* Once marked, "Next Question" already does what skipping would. */}
        {onSkip && !result && (
          <button type="button" onClick={onSkip} className={OUTLINE}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Skip
          </button>
        )}
      </div>
    </form>
  );
}
