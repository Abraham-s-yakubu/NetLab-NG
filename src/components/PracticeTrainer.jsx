import { useEffect, useState } from 'react';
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

/** New questions, or with `page="review"` the ones answered wrong before. */
export default function PracticeTrainer({ page, onDueChange }) {
  const [deck, setDeck] = useState(loadDeck);
  const dueCount = dueCards(deck, Date.now()).length;

  useEffect(() => {
    onDueChange(dueCount);
  }, [dueCount, onDueChange]);

  const updateDeck = (next) => {
    setDeck(next);
    writeJson(local, DECK_KEY, next);
  };

  return page === 'review' ? (
    <ReviewQueue deck={deck} onDeckChange={updateDeck} />
  ) : (
    <NewQuestions onMiss={(question) => updateDeck(addMiss(deck, question, Date.now()))} />
  );
}
