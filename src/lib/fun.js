/** Pure rules for praise messages and the "make the number" binary game. */
import { BIT_WEIGHTS } from './constants.js';

export const PRAISE = ['Sharp!', 'Correct!', 'Nice one!', 'Spot on!', 'Well done!'];

/** Streaks of 3, 5 and every 10 get a bigger celebration. */
export function isStreakMilestone(streak) {
  return streak === 3 || streak === 5 || (streak > 0 && streak % 10 === 0);
}

export function praiseFor(streak, random = Math.random) {
  if (isStreakMilestone(streak)) return { text: `${streak} in a row!`, big: true };
  return { text: PRAISE[Math.floor(random() * PRAISE.length)], big: false };
}

/** A number from 1 to 255 that differs from the previous one. */
export function nextTarget(previous, random = Math.random) {
  const target = 1 + Math.floor(random() * 254);
  // 254 choices plus this shift leaves out exactly one number: the previous.
  return previous >= 1 && target >= previous ? target + 1 : target;
}

/** Adds up the weights of the bits that are on, most significant bit first. */
export function bitsToValue(bits) {
  return bits.reduce((sum, on, index) => sum + (on ? BIT_WEIGHTS[index] : 0), 0);
}

/**
 * The line under the number game. Two numbers are never split only by a full
 * stop, which reads as one decimal ("128. 85").
 */
export function bitStatus(value, target) {
  if (value === target) return `Got it! ${target} is ${target.toString(2).padStart(8, '0')}.`;
  return value < target
    ? `You have ${value}, so you need ${target - value} more`
    : `You have ${value}, which is ${value - target} too many`;
}
