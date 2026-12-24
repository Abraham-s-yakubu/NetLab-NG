import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { buzz } from '../../lib/motion.js';

/**
 * One multiple-choice question. A wrong choice can be followed by another try.
 * Give it a new `key` for each question.
 */
export default function Quiz({ question, nextLabel, onFirstTry, onSolve, onNext }) {
  const [tried, setTried] = useState([]);
  const solved = tried.includes(question.answer);

  const choose = (index) => {
    if (solved || tried.includes(index)) return;
    if (!tried.length) onFirstTry(index === question.answer);
    setTried([...tried, index]);
    if (index === question.answer) onSolve();
    buzz(index === question.answer ? 30 : [40, 60, 40]);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {question.options.map((option, index) => {
          const chosen = tried.includes(index);
          const right = chosen && index === question.answer;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(index)}
              aria-disabled={solved || chosen}
              className={`flex min-h-12 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                right
                  ? 'pop-in rounded-2xl border-2 border-teal-600 bg-teal-50 text-teal-900'
                  : chosen
                    ? 'shake rounded-2xl border-2 border-amber-500 bg-amber-50 text-amber-900'
                    : 'clay-control text-slate-800'
              }`}
            >
              {option}
              {chosen &&
                (right ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-700" aria-label="Correct" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-label="Not this one" />
                ))}
            </button>
          );
        })}
      </div>

      <div role="status">
        {solved ? (
          <p className="bento-card-mint px-3.5 py-2.5 text-xs leading-relaxed text-slate-800">
            <strong className="text-teal-900">Correct. </strong>
            {question.why}
          </p>
        ) : (
          tried.length > 0 && (
            <p className="text-xs font-semibold text-amber-800">Not quite. Try another one.</p>
          )
        )}
      </div>

      {solved && (
        <button
          type="button"
          onClick={onNext}
          className="clay-pill-active inline-flex min-h-11 items-center gap-1.5 px-5 text-xs font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          {nextLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
