import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { BIT_WEIGHTS } from '../lib/constants.js';
import { bitStatus, bitsToValue, nextTarget, praiseFor } from '../lib/fun.js';
import { buzz, celebrate } from '../lib/motion.js';
import { FOCUS_RING, META, OUTLINE, PRIMARY, TITLE } from './ui.js';

const ALL_OFF = BIT_WEIGHTS.map(() => false);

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
    <section aria-label="Make the number" className="mx-auto max-w-xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className={TITLE}>Make the number</h2>
          <p className={`mt-1 ${META}`}>Switch bits on until they add up to it.</p>
        </div>
        <p className="shrink-0 text-[13px] font-bold text-brand-dark">Streak {streak}</p>
      </div>

      <div className="py-2 text-center">
        <p className={META}>Target</p>
        <p key={target} className="pop font-mono text-6xl font-bold tabular-nums text-brand">
          {target}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {BIT_WEIGHTS.map((weight, index) => (
          <button
            key={weight}
            type="button"
            onClick={() => toggle(index)}
            disabled={solved}
            aria-pressed={bits[index]}
            aria-label={`Bit worth ${weight}`}
            className={`flex h-16 flex-col items-center justify-center rounded-control ${FOCUS_RING} ${
              bits[index] ? 'bit-net' : 'bit-off'
            }`}
          >
            {/* A new key when the bit changes replays the pop. */}
            <span key={String(bits[index])} className="pop font-mono text-2xl font-bold">
              {bits[index] ? 1 : 0}
            </span>
            <span className="font-mono text-xs font-semibold">{weight}</span>
          </button>
        ))}
      </div>

      <p role="status" className="text-center text-[15px] font-bold">
        {bitStatus(value, target)}
      </p>

      <button type="button" onClick={newNumber} className={`w-full ${solved ? PRIMARY : OUTLINE}`}>
        {solved ? 'Next number' : 'Skip (ends streak)'}
        {solved ? (
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </section>
  );
}
