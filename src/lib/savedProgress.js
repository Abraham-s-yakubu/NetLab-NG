/** Everything about a learner that is kept on the device, read and written as one. */
import { cleanProgress } from './lessons.js';
import { DONE_KEY, PLACE_KEY, cleanPlaces } from './lessonPlace.js';
import { DECK_KEY, parseDeck } from './leitner.js';
import { RESULTS_KEY, cleanResults } from './results.js';
import { STARS_KEY, cleanStars } from './stars.js';
import { STORIES_KEY, cleanSolved } from './stories.js';
import { readJson, writeJson } from './storage.js';

const PARTS = {
  done: [DONE_KEY, cleanProgress],
  places: [PLACE_KEY, cleanPlaces],
  deck: [DECK_KEY, parseDeck],
  stories: [STORIES_KEY, cleanSolved],
  results: [RESULTS_KEY, cleanResults],
  stars: [STARS_KEY, cleanStars]
};

export function loadProgress(storage) {
  return Object.fromEntries(
    Object.entries(PARTS).map(([name, [key, clean]]) => [name, clean(readJson(storage, key, null))])
  );
}

export function saveProgress(storage, progress) {
  for (const [name, [key]] of Object.entries(PARTS)) writeJson(storage, key, progress[name]);
}
