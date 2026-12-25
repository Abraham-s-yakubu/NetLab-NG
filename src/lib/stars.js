/** Best stars earned in each lesson. All functions are pure. */
import { LESSONS } from './lessons.js';

export const STARS_KEY = 'netlab-stars-v1';

/** Saved stars may be missing, edited or from an older version. */
export function cleanStars(saved) {
  const stars = {};
  for (const { id } of LESSONS) {
    const count = saved?.[id];
    if (Number.isInteger(count) && count >= 1 && count <= 3) stars[id] = count;
  }
  return stars;
}

/** Each lesson keeps the better of the two. */
export function mergeStars(here, other) {
  const merged = { ...here };
  for (const [id, count] of Object.entries(other)) merged[id] = Math.max(merged[id] ?? 0, count);
  return cleanStars(merged);
}

export function totalStars(stars) {
  return Object.values(stars).reduce((sum, count) => sum + count, 0);
}
