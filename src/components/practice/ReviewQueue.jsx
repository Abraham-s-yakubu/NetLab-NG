import { useState } from 'react';
import { praiseFor } from '../../lib/fun.js';
import { questionFromSeed } from '../../lib/practice.js';
import {
  BOX_DAYS,
  LAST_BOX,
  boxCounts,
  dueCards,
  gradeCard,
  nextDue,
  postponeCard
} from '../../lib/leitner.js';
import { recordResult } from '../../lib/results.js';
import { BODY, META } from '../ui.js';
import QuestionCard from './QuestionCard.jsx';
import WorkedSolution from './WorkedSolution.jsx';

function firstDue(deck) {
  const card = dueCards(deck, Date.now())[0];
  return card ? { card, question: questionFromSeed(card.level, card.seed) } : null;
}

const formatDay = (time) =>
  new Date(time).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function outcome(card, correct) {
  if (!correct) return 'Back to box 1.';
  const box = card.box + 1;
  if (!(box in BOX_DAYS)) return 'Learned. Removed from your review list.';
  const days = BOX_DAYS[box];
  return `Moved to box ${box}. Due again in ${days} ${days === 1 ? 'day' : 'days'}.`;
}

export default function ReviewQueue({ deck, onDeckChange }) {
  // The question on screen is held here, so grading it does not swap it away.
  const [current, setCurrent] = useState(() => firstDue(deck));
  const [result, setResult] = useState(null);
  const [turn, setTurn] = useState(0);
  const [praise, setPraise] = useState(null);
  const dueCount = dueCards(deck, Date.now()).length;

  const show = (nextDeck) => {
    setCurrent(firstDue(nextDeck));
    setResult(null);
    setTurn(turn + 1);
  };

  const handleAnswer = (checked) => {
    setResult(checked);
    recordResult(() => localStorage, `level-${current.card.level}`, checked.correct);
    const learned = checked.correct && current.card.box === LAST_BOX;
    setPraise(learned ? { text: 'Learned it!', big: true } : praiseFor(0));
    onDeckChange(gradeCard(deck, current.card.id, checked.correct, Date.now()));
  };

  const handleSkip = () => {
    const nextDeck = postponeCard(deck, current.card.id, Date.now());
    onDeckChange(nextDeck);
    show(nextDeck);
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <section aria-label="Review boxes" className="space-y-2.5">
        <p className={META}>
          Missed questions come back here. Each right answer moves one up a box and waits longer.
        </p>
        <ol className="grid grid-cols-5 divide-x divide-line border-y border-line">
          {boxCounts(deck).map((count, index) => (
            <li key={index} className="py-2 text-center">
              <span className="block text-xs text-muted">Box {index + 1}</span>
              <span className="block font-mono text-[17px] font-bold">{count}</span>
            </li>
          ))}
        </ol>
      </section>

      {current ? (
        <>
          <QuestionCard
            key={turn}
            question={current.question}
            result={result}
            onAnswer={handleAnswer}
            onNext={() => show(deck)}
            onSkip={!result && dueCount > 1 ? handleSkip : undefined}
          />
          {result && (
            <WorkedSolution
              question={current.question}
              result={result}
              praise={praise}
              note={outcome(current.card, result.correct)}
            />
          )}
        </>
      ) : (
        <p role="status" className={`py-4 text-center ${BODY}`}>
          {deck.length
            ? `Nothing is due now. Your next review is on ${formatDay(nextDue(deck))}.`
            : 'No missed questions yet. Any you get wrong in Practice will appear here.'}
        </p>
      )}
    </div>
  );
}
