/**
 * Where a learner is in each lesson. A place is { step, solved }: the page or
 * question on screen, and the questions already answered. All functions are pure.
 */
import { LESSONS } from './lessons.js';

export const DONE_KEY = 'netlab-lessons-v1';
export const PLACE_KEY = 'netlab-lesson-place-v1';

/** A lesson's steps are its pages followed by its questions. */
export function lessonLength({ cards, quiz }) {
  return cards.length + quiz.length;
}

export function describeStep(lesson, step) {
  return step < lesson.cards.length
    ? `page ${step + 1}`
    : `question ${step - lesson.cards.length + 1}`;
}

/**
 * The step to show after a question: the next unanswered one, wrapping round to
 * any that were jumped over. The lesson length means the lesson is finished.
 */
export function stepAfterQuestion(lesson, index, solved) {
  const count = lesson.quiz.length;
  for (let offset = 1; offset < count; offset++) {
    const next = (index + offset) % count;
    if (!solved.includes(next)) return lesson.cards.length + next;
  }
  return lessonLength(lesson);
}

/** Keeps only places that fit the lessons as they are now. */
export function cleanPlaces(saved) {
  const places = {};
  for (const lesson of LESSONS) {
    const place = saved?.[lesson.id];
    const step = place?.step;
    if (!Number.isInteger(step) || step < 0 || step >= lessonLength(lesson)) continue;
    const solved = lesson.quiz
      .map((_, index) => index)
      .filter((index) => Array.isArray(place.solved) && place.solved.includes(index));
    // The first page with nothing answered is the same as not having started.
    if (step > 0 || solved.length) places[lesson.id] = { step, solved };
  }
  return places;
}
