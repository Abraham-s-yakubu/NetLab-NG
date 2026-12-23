/**
 * Leitner boxes for missed questions. A card holds only what is needed to rebuild
 * its question: { id, level, seed, box, due }. All functions are pure.
 */

/** Days to wait after a card reaches each box. Box 1 is due at once. */
export const BOX_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };
export const LAST_BOX = 5;
export const MAX_CARDS = 200;
export const DECK_KEY = 'netlab-review-v1';

/** Midnight (local time) `days` after `now`, so "tomorrow" means any time tomorrow. */
export function dayAfter(now, days) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/** A missed question goes to box 1, whether or not it was already saved. */
export function addMiss(deck, { id, level, seed }, now) {
  const others = deck.filter((card) => card.id !== id);
  if (others.length >= MAX_CARDS) {
    // Make room by dropping the best-known card.
    const best = others.reduce((a, b) => (b.box > a.box ? b : a));
    others.splice(others.indexOf(best), 1);
  }
  return [...others, { id, level, seed, box: 1, due: now }];
}

/**
 * A right answer moves the card up one box, or retires it from the last box.
 * A wrong answer sends it back to box 1.
 */
export function gradeCard(deck, id, correct, now) {
  return deck.flatMap((card) => {
    if (card.id !== id) return [card];
    if (!correct) return [{ ...card, box: 1, due: now }];
    if (card.box >= LAST_BOX) return [];
    const box = card.box + 1;
    return [{ ...card, box, due: dayAfter(now, BOX_DAYS[box]) }];
  });
}

/** Moves a skipped card behind the other due cards. */
export function postponeCard(deck, id, now) {
  return deck.map((card) => (card.id === id ? { ...card, due: now } : card));
}

export function dueCards(deck, now) {
  return deck.filter((card) => card.due <= now).sort((a, b) => a.due - b.due || a.box - b.box);
}

/** When the next card becomes due, or null for an empty deck. */
export function nextDue(deck) {
  return deck.length ? Math.min(...deck.map((card) => card.due)) : null;
}

export function boxCounts(deck) {
  return Object.keys(BOX_DAYS).map((box) => deck.filter((c) => c.box === Number(box)).length);
}

function isCard(card) {
  return (
    card !== null &&
    typeof card === 'object' &&
    typeof card.id === 'string' &&
    ['a', 'b', 'c'].includes(card.level) &&
    Number.isInteger(card.seed) &&
    Number.isInteger(card.box) &&
    card.box >= 1 &&
    card.box <= LAST_BOX &&
    Number.isFinite(card.due)
  );
}

/** Reads a stored deck, ignoring anything damaged or hand-edited. */
export function parseDeck(value) {
  return Array.isArray(value) ? value.filter(isCard).slice(-MAX_CARDS) : [];
}
