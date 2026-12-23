import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { BIT_WEIGHTS } from '../lib/constants.js';
import { bitsToValue, nextTarget, praiseFor } from '../lib/fun.js';
import { buzz, celebrate } from '../lib/motion.js';

const ALL_OFF = BIT_WEIGHTS.map(() => false);
const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

function status(value, target) {
  if (value === target) return `Got it! ${target} is ${target.toString(2).padStart(8, '0')}.`;
  return value < target ? `${target - value} to go` : `${value - target} too many`;
}

export default function BitGame() {
  const [target, setTarget] = useState(() => nextTarget(0));
  const [bits, setBits] = useState(ALL_OFF);
  const [streak, setStreak] = useState(0);
  const [praise, setPraise] = useState(null);
  const value = bitsToValue(bits);
  const solved = praise !== null;

  useEffect(() => (praise ? celebrate(praise) : undefined), [praise]);

  const toggle = (index) => {
    const next = bits.map((on, i) => (i === index ? !on : on));
    setBits(next);
    if (bitsToValue(next) === target) {
      setStreak(streak + 1);
      setPraise(praiseFor(streak + 1));
      buzz(40);
    } else {
      buzz(10);
    }
  };

  const newNumber = () => {
    if (!solved) setStreak(0);
    setTarget(nextTarget(target));
    setBits(ALL_OFF);
    setPraise(null);
  };

  return (
    <section aria-label="Make the number" className="bento-card p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Make the number</h2>
          <p className="mt-0.5 text-xs text-slate-600">Switch bits on until they add up to it.</p>
        </div>
        <p className="shrink-0 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
          Streak {streak}
        </p>
      </div>

      <div className="bento-hero p-4 text-center text-white">
        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-100">Target</p>
        <p key={target} className="pop font-mono text-5xl font-bold tabular-nums">
          {target}
        </p>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {BIT_WEIGHTS.map((weight, index) => (
          <button
            key={weight}
            type="button"
            onClick={() => toggle(index)}
            disabled={solved}
            aria-pressed={bits[index]}
            aria-label={`Bit worth ${weight}`}
            className={`flex h-16 flex-col items-center justify-center rounded-2xl ${FOCUS_RING} ${
              bits[index] ? 'clay-bit-net' : 'clay-bit-off'
            }`}
          >
            {/* A new key when the bit changes replays the pop. */}
            <span key={String(bits[index])} className="pop font-mono text-2xl font-bold">
              {bits[index] ? 1 : 0}
            </span>
            <span className="font-mono text-[11px] font-semibold opacity-80">{weight}</span>
          </button>
        ))}
      </div>

      <p role="status" className="text-center text-sm font-bold text-slate-800">
        <span className="font-mono">You have {value}.</span> {status(value, target)}
      </p>

      <button
        type="button"
        onClick={newNumber}
        className={`w-full min-h-11 inline-flex items-center justify-center gap-1.5 text-xs font-bold ${FOCUS_RING} ${
          solved ? 'clay-pill-active text-white' : 'clay-pill text-slate-700'
        }`}
      >
        {solved ? 'Next number' : 'Skip this number (ends your streak)'}
        {solved ? (
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </section>
  );
}
