import { useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { shuffle } from '../../lib/activities.js';
import { buzz, celebrate } from '../../lib/motion.js';
import ArrowText from '../ArrowText.jsx';
import { FOCUS_RING } from '../ui.js';

const CHOICE = `choice min-h-12 w-full px-3 py-2 text-[15px] font-semibold ${FOCUS_RING}`;
const RIGHT = 'rounded-control border-2 border-brand bg-brand-tint text-brand-dark';
const WRONG = 'shake rounded-control border-2 border-amber-500 bg-amber-50 text-amber-900';

/** Tap the items one by one in the right order. */
function Order({ items, onRight, onWrong, onComplete }) {
  const [mixed] = useState(() => shuffle(items));
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState(null);

  const tap = (item) => {
    if (item !== items[placed]) {
      setWrong((previous) => ({ item, turn: (previous?.turn ?? 0) + 1 }));
      onWrong('Not that one yet. What has to happen first?');
      return;
    }
    setWrong(null);
    setPlaced(placed + 1);
    if (placed + 1 === items.length) onComplete();
    else onRight(`Yes. ${items.length - placed - 1} to go.`);
  };

  return (
    <div className="space-y-2.5">
      {placed > 0 && (
        <ol className="space-y-1.5">
          {items.slice(0, placed).map((item, index) => (
            <li key={item} className={`pop-in flex items-center gap-2.5 px-3 py-2 text-[15px] font-semibold ${RIGHT}`}>
              <span className="font-mono text-[13px] font-bold">{index + 1}</span>
              {item}
            </li>
          ))}
        </ol>
      )}
      {mixed
        .filter((item) => items.indexOf(item) >= placed)
        .map((item) => (
          <button
            // A new key on each wrong tap replays the shake.
            key={wrong?.item === item ? `${item}-${wrong.turn}` : item}
            type="button"
            onClick={() => tap(item)}
            className={wrong?.item === item ? `min-h-12 w-full px-3 py-2 text-[15px] font-semibold ${WRONG} ${FOCUS_RING}` : CHOICE}
          >
            {item}
          </button>
        ))}
    </div>
  );
}

/** Pick the partner of each item on the left. */
function Match({ pairs, onRight, onWrong, onComplete }) {
  const [answers] = useState(() => shuffle(pairs.map(([, right]) => right)));
  const [matched, setMatched] = useState([]);
  const [chosen, setChosen] = useState(0);
  const [wrong, setWrong] = useState(null);

  const answer = (right) => {
    if (pairs[chosen][1] !== right) {
      setWrong((previous) => ({ right, turn: (previous?.turn ?? 0) + 1 }));
      onWrong(`That does not go with “${pairs[chosen][0]}”. Try another.`);
      return;
    }
    const next = [...matched, chosen];
    setWrong(null);
    setMatched(next);
    if (next.length === pairs.length) {
      onComplete();
      return;
    }
    setChosen(pairs.findIndex((_, index) => !next.includes(index)));
    onRight(`Matched: ${pairs[chosen][0]} and ${right}.`);
  };

  const look = (done, active) => {
    const base = `flex min-h-12 w-full items-center justify-center gap-1.5 break-words px-2.5 py-2 text-[13px] font-semibold ${FOCUS_RING}`;
    if (done) return `${base} ${RIGHT}`;
    if (active) return `${base} btn-solid text-white`;
    return `${base} choice`;
  };

  return (
    <div className="space-y-2">
      <p className="text-[13px] font-semibold text-muted">Find the partner of the highlighted one.</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          {pairs.map(([left], index) => (
            <button
              key={left}
              type="button"
              disabled={matched.includes(index)}
              aria-pressed={chosen === index && !matched.includes(index)}
              onClick={() => setChosen(index)}
              className={look(matched.includes(index), chosen === index)}
            >
              {matched.includes(index) && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {left}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {answers.map((right) => {
            const done = matched.some((index) => pairs[index][1] === right);
            return (
              <button
                key={wrong?.right === right ? `${right}-${wrong.turn}` : right}
                type="button"
                disabled={done}
                onClick={() => answer(right)}
                className={wrong?.right === right ? `min-h-12 w-full px-2.5 py-2 text-[13px] font-semibold ${WRONG} ${FOCUS_RING}` : look(done, false)}
              >
                {done && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                {right}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Put each thing, one at a time, into the right group. */
function Sort({ groups, items, onRight, onWrong, onComplete }) {
  const [mixed] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(null);
  const current = mixed[index];

  const choose = (group) => {
    const [label, right] = current;
    if (group !== right) {
      setWrong((previous) => ({ group, turn: (previous?.turn ?? 0) + 1 }));
      onWrong('Not that group. Try again.');
      return;
    }
    setWrong(null);
    setIndex(index + 1);
    if (index + 1 === mixed.length) onComplete();
    else onRight(`Yes: ${label} → ${groups[group]}.`);
  };

  if (!current) return null;

  return (
    <div className="space-y-2.5">
      <p className="text-[13px] font-semibold text-muted">
        {index + 1} of {mixed.length}
      </p>
      <p
        key={current[0]}
        className="pop-in well flex min-h-20 items-center justify-center px-4 py-3 text-center text-[17px] font-bold"
      >
        {current[0]}
      </p>
      <div className="flex gap-2">
        {groups.map((group, number) => (
          <button
            key={wrong?.group === number ? `${group}-${wrong.turn}` : group}
            type="button"
            onClick={() => choose(number)}
            className={wrong?.group === number ? `min-h-12 w-full px-2 py-2 text-[15px] font-semibold ${WRONG} ${FOCUS_RING}` : CHOICE}
          >
            {group}
          </button>
        ))}
      </div>
    </div>
  );
}

const GAMES = { order: Order, match: Match, sort: Sort };

/**
 * A hands-on page. `onSlip` reports a first wrong tap and `onDone` a finished
 * game. Give it a new `key` for each page.
 */
export default function Activity({ activity, onSlip, onDone }) {
  const [note, setNote] = useState('');
  const [complete, setComplete] = useState(false);
  // Playing again starts a fresh game.
  const [round, setRound] = useState(0);
  const Game = GAMES[activity.type];

  const wrong = (message) => {
    setNote(message);
    buzz([40, 60, 40]);
    onSlip();
  };
  const right = (message) => {
    setNote(message);
    buzz(30);
  };
  const finish = () => {
    setNote('');
    setComplete(true);
    buzz(60);
    celebrate({ text: 'Nailed it!' });
    onDone();
  };

  return (
    <div className="space-y-3">
      <p className="text-[15px] leading-relaxed">{activity.prompt}</p>
      <Game key={round} {...activity} onRight={right} onWrong={wrong} onComplete={finish} />
      <div role="status">
        {complete ? (
          <div className="panel-tint flex gap-2 px-4 py-3 text-[15px] leading-relaxed">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <p>
              <strong className="text-brand-dark">All done. </strong>
              {activity.done}
            </p>
          </div>
        ) : (
          note && (
            <p className="text-[13px] font-semibold">
              <ArrowText text={note} />
            </p>
          )
        )}
      </div>
      {complete && (
        <button
          type="button"
          onClick={() => {
            setComplete(false);
            setRound(round + 1);
          }}
          className={`min-h-11 rounded px-1 text-[13px] font-semibold text-muted underline underline-offset-4 ${FOCUS_RING}`}
        >
          Play this game again
        </button>
      )}
    </div>
  );
}
