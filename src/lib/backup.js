/**
 * Progress as a text code, to move it between phones without an account. The
 * code is base64 so chat apps cannot change its quotes or break it on new lines.
 */
import { cleanProgress } from './lessons.js';
import { cleanPlaces } from './lessonPlace.js';
import { cleanResults, mergeResults } from './results.js';
import { cleanSolved } from './stories.js';
import { MAX_CARDS, parseDeck } from './leitner.js';
import { cleanStars, mergeStars } from './stars.js';
import { questionFromSeed } from './practice.js';

const PREFIX = 'NETLAB1.';
const LEVELS = ['a', 'b', 'c'];

export function makeBackup({ done, places, deck, stories, results, stars }) {
  // A card's id can be rebuilt from its level and seed, so it is left out.
  const cards = deck.map(({ level, seed, box, due }) => [level, seed, box, due]);
  return PREFIX + btoa(JSON.stringify({ done, places, cards, stories, results, stars }));
}

/** Returns the saved progress, or null if the code is damaged or not ours. */
export function readBackup(code) {
  const text = String(code).replace(/\s+/g, '');
  if (!text.startsWith(PREFIX)) return null;
  try {
    const { done, places, cards, stories, results, stars } = JSON.parse(atob(text.slice(PREFIX.length)));
    const deck = cards.slice(-MAX_CARDS).flatMap(([level, seed, box, due]) => {
      if (!LEVELS.includes(level) || !Number.isInteger(seed)) return [];
      return [{ id: questionFromSeed(level, seed).id, level, seed, box, due }];
    });
    // Older codes have no stories, results or stars.
    return {
      done: cleanProgress(done),
      places: cleanPlaces(places),
      deck: parseDeck(deck),
      stories: cleanSolved(stories),
      results: cleanResults(results),
      stars: cleanStars(stars)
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

  const both = (a, b) => [...new Set([...a, ...b])];
  const places = { ...here.places };
  for (const [id, place] of Object.entries(restored.places)) {
    const mine = places[id];
    places[id] = mine
      ? {
          step: Math.max(mine.step, place.step),
          solved: both(mine.solved, place.solved),
          played: both(mine.played, place.played),
          slipped: both(mine.slipped, place.slipped)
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
    results: mergeResults(here.results, restored.results),
    stars: mergeStars(here.stars, restored.stars)
  };
}
