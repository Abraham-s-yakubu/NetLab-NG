import { useState } from 'react';
import { addMiss, dueCards, parseDeck } from '../lib/leitner.js';
import { questionFromSeed } from '../lib/practice.js';
import { readJson, writeJson } from '../lib/storage.js';
import NewQuestions from './practice/NewQuestions.jsx';
import ReviewQueue from './practice/ReviewQueue.jsx';

const DECK_KEY = 'netlab-review-v1';
const local = () => localStorage;

/** Drops cards whose question an app update has changed. */
function loadDeck() {
  return parseDeck(readJson(local, DECK_KEY, [])).filter(
    (card) => questionFromSeed(card.level, card.seed).id === card.id
  );
}

export default function PracticeTrainer() {
  const [mode, setMode] = useState('new');
  const [deck, setDeck] = useState(loadDeck);
  const dueCount = dueCards(deck, Date.now()).length;

  const updateDeck = (next) => {
    setDeck(next);
    writeJson(local, DECK_KEY, next);
  };

  const modes = [
    { id: 'new', label: 'New questions' },
    { id: 'review', label: `Review (${dueCount} due)` }
  ];

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Practice mode" className="bento-card grid grid-cols-2 gap-1.5 p-2">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            aria-pressed={mode === item.id}
            className={`min-h-11 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              mode === item.id ? 'clay-pill-active text-white' : 'clay-pill text-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'new' ? (
        <NewQuestions onMiss={(question) => updateDeck(addMiss(deck, question, Date.now()))} />
      ) : (
        <ReviewQueue deck={deck} onDeckChange={updateDeck} />
      )}
    </div>
  );
}
