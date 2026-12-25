/**
 * Helpers for the course. The lessons themselves are in course/.
 * In lesson text, [[key]] shows the glossary term and [[key|words]] shows other
 * words that explain the same term.
 */

import { GLOSSARY } from './course/glossary.js';
import { UNITS } from './course/units.js';

export { GLOSSARY, UNITS };
export const LESSONS = UNITS.flatMap((unit) => unit.lessons);

/** "2.3" for the third lesson of the second unit. */
export function lessonNumber(id) {
  for (const [u, unit] of UNITS.entries()) {
    const l = unit.lessons.findIndex((lesson) => lesson.id === id);
    if (l >= 0) return `${u + 1}.${l + 1}`;
  }
  return '';
}

export function unitOf(id) {
  return UNITS.find((unit) => unit.lessons.some((lesson) => lesson.id === id));
}

/** Splits lesson text into plain strings and { key, text } terms. */
export function splitTerms(text) {
  return text
    .split(/(\[\[[^\]]+\]\])/)
    .filter(Boolean)
    .map((piece) => {
      const match = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/.exec(piece);
      if (!match) return piece;
      const [, key, words] = match;
      return { key, text: words ?? GLOSSARY[key]?.term ?? key };
    });
}

/**
 * Moves punctuation that follows a term into that term's `after`, so a line
 * never starts with a stray colon or full stop.
 */
export function joinPunctuation(pieces) {
  const joined = [];
  for (const piece of pieces) {
    const previous = joined.at(-1);
    if (typeof piece === 'string' && previous && typeof previous !== 'string') {
      const [after] = /^[.,:;!?]*/.exec(piece);
      joined[joined.length - 1] = { ...previous, after };
      if (piece.length > after.length) joined.push(piece.slice(after.length));
    } else {
      joined.push(piece);
    }
  }
  return joined;
}

/** Saved progress may be missing, edited or from an older version. */
export function cleanProgress(saved) {
  if (!Array.isArray(saved)) return [];
  return LESSONS.map((lesson) => lesson.id).filter((id) => saved.includes(id));
}

/** The first lesson not yet finished, or undefined when all are. */
export function nextLesson(done) {
  return LESSONS.find((lesson) => !done.includes(lesson.id));
}
