import { useState } from 'react';
import { ArrowRight, CheckCircle2, Lightbulb, RefreshCw, XCircle } from 'lucide-react';
import { checkAnswer, hasAnswer } from '../../lib/practice.js';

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
    <form onSubmit={handleSubmit} className="bento-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
            Level {question.level.toUpperCase()}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {question.topic}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          aria-expanded={showHint}
          className="clay-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:text-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          {showHint ? 'Hide Hint' : 'Hint'}
        </button>
      </div>

      <p className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-relaxed">
        {question.prompt}
      </p>

      {showHint && (
        <div className="bento-card-sky px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed">
          <strong className="text-sky-900">Hint: </strong>
          {question.hint}
        </div>
      )}

      {question.kind === 'vlsm' ? (
        <div className="space-y-2.5">
          {question.requirements.map((req) => {
            const detail = result?.details?.find((d) => d.name === req.name);
            return (
              <div
                key={req.name}
                className={`clay-well p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between ${
                  detail
                    ? detail.correct
                      ? 'border-teal-300 bg-teal-50/50'
                      : 'border-amber-300 bg-amber-50/50'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {req.name}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 shrink-0">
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
                    className="clay-input w-full px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-75"
                  />
                  {detail &&
                    (detail.correct ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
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
          <label
            htmlFor="practice-answer-input"
            className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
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
            className="clay-input w-full px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 disabled:opacity-75"
          />
        </div>
      )}

      {needsAnswer && (
        <p role="alert" className="text-xs font-semibold text-amber-800">
          Type an answer first, or skip the question.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {!result ? (
          <button
            type="submit"
            className="clay-pill-active inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Check Answer
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="clay-pill-active inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white transition-transform active:translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            Next Question
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="clay-pill inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-teal-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {result ? 'Another One' : 'Skip'}
        </button>
        )}
      </div>
    </form>
  );
}
