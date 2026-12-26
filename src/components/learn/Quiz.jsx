import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { buzz } from '../../lib/motion.js';

/**
 * One multiple-choice question. A wrong choice can be followed by another try.
 * Give it a new `key` for each question.
 */
export default function Quiz({ question, onFirstTry, onSolve }) {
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
              className={`flex min-h-12 w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[15px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                right
                  ? 'pop-in rounded-control border-2 border-brand bg-brand-tint text-brand-dark'
                  : chosen
                    ? 'shake rounded-control border-2 border-amber-500 bg-amber-50 text-amber-900'
                    : 'choice'
              }`}
            >
              {option}
              {chosen &&
                (right ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-brand" aria-label="Correct" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-amber-700" aria-label="Not this one" />
                ))}
            </button>
          );
        })}
      </div>

      <div role="status">
        {solved ? (
          <p className="panel-tint px-4 py-3 text-[15px] leading-relaxed">
            <strong className="text-brand-dark">Correct. </strong>
            {question.why}
          </p>
        ) : (
          tried.length > 0 && (
            <p className="text-[13px] font-semibold text-amber-800">Not quite. Try another one.</p>
          )
        )}
      </div>
    </div>
  );
}
