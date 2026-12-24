/**
 * Progress as a text code, to move it between phones without an account. The
 * code is base64 so chat apps cannot change its quotes or break it on new lines.
 */
import { cleanProgress } from './lessons.js';
import { cleanPlaces } from './lessonPlace.js';
import { cleanResults, mergeResults } from './results.js';
import { cleanSolved } from './stories.js';
import { MAX_CARDS, parseDeck } from './leitner.js';
import { questionFromSeed } from './practice.js';

const PREFIX = 'NETLAB1.';
const LEVELS = ['a', 'b', 'c'];

export function makeBackup({ done, places, deck, stories, results }) {
  // A card's id can be rebuilt from its level and seed, so it is left out.
  const cards = deck.map(({ level, seed, box, due }) => [level, seed, box, due]);
  return PREFIX + btoa(JSON.stringify({ done, places, cards, stories, results }));
}

/** Returns the saved progress, or null if the code is damaged or not ours. */
export function readBackup(code) {
  const text = String(code).replace(/\s+/g, '');
  if (!text.startsWith(PREFIX)) return null;
  try {
    const { done, places, cards, stories, results } = JSON.parse(atob(text.slice(PREFIX.length)));
    const deck = cards.slice(-MAX_CARDS).flatMap(([level, seed, box, due]) => {
      if (!LEVELS.includes(level) || !Number.isInteger(seed)) return [];
      return [{ id: questionFromSeed(level, seed).id, level, seed, box, due }];
    });
    // Older codes have no stories or results.
    return {
      done: cleanProgress(done),
      places: cleanPlaces(places),
      deck: parseDeck(deck),
      stories: cleanSolved(stories),
      results: cleanResults(results)
    };
  } catch {
    return null;
  }
}

/**
 * Adds restored progress to what is here, never removing any. Where both have
 * the same item, the further one wins.
 */
export function mergeProgress(here, restored) {
  const done = cleanProgress([...here.done, ...restored.done]);

  const places = { ...here.places };
  for (const [id, place] of Object.entries(restored.places)) {
    const mine = places[id];
    places[id] = mine
      ? {
          step: Math.max(mine.step, place.step),
          solved: [...new Set([...mine.solved, ...place.solved])]
        }
      : place;
  }

  const cards = new Map(here.deck.map((card) => [card.id, card]));
  for (const card of restored.deck) {
    const mine = cards.get(card.id);
    if (!mine || card.box > mine.box) cards.set(card.id, card);
  }

  return {
    done,
    places: cleanPlaces(places),
    deck: parseDeck([...cards.values()]),
    stories: cleanSolved([...here.stories, ...restored.stories]),
    results: mergeResults(here.results, restored.results)
  };
}
