/** Logic for the hands-on parts of lessons. All functions are pure. */

/**
 * A mixed-up copy. With two or more items it never comes back in the order it
 * arrived, which for an ordering game would be the answer.
 */
export function shuffle(items, random = Math.random) {
  const mixed = [...items];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  if (mixed.length > 1 && mixed.every((item, i) => item === items[i])) mixed.push(mixed.shift());
  return mixed;
}

/** The steps of a lesson that hold an activity. */
export function activitySteps({ cards }) {
  return cards.flatMap((card, index) => (card.activity ? [index] : []));
}

/**
 * Stars for a finished lesson: 1 for finishing, 2 when every activity was
 * played with at most two slips, 3 when there were none. A slip is a question
 * or activity not got right first time.
 */
export function starsFor(lesson, { played, slipped }) {
  const allPlayed = activitySteps(lesson).every((step) => played.includes(step));
  if (!allPlayed || slipped.length > 2) return 1;
  return slipped.length ? 2 : 3;
}
