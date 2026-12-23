import test from 'node:test';
import assert from 'node:assert/strict';
import { PRAISE, bitStatus, bitsToValue, isStreakMilestone, nextTarget, praiseFor } from '../src/lib/fun.js';
import { motionAllowed } from '../src/lib/motion.js';

test('streaks of 3, 5 and every 10 are celebrated in a bigger way', () => {
  const milestones = Array.from({ length: 31 }, (_, i) => i).filter(isStreakMilestone);
  assert.deepEqual(milestones, [3, 5, 10, 20, 30]);
  assert.deepEqual(praiseFor(5), { text: '5 in a row!', big: true });
  assert.deepEqual(praiseFor(1, () => 0), { text: PRAISE[0], big: false });
  assert.deepEqual(praiseFor(2, () => 0.999), { text: PRAISE.at(-1), big: false });
});

test('the next target stays in 1 to 255 and never repeats the last one', () => {
  for (const previous of [0, 1, 128, 254, 255]) {
    const seen = new Set();
    for (let i = 0; i < 254; i++) seen.add(nextTarget(previous, () => (i + 0.5) / 254));
    assert.equal(seen.size, 254);
    assert.equal(seen.has(previous), false);
    assert.ok([...seen].every((n) => n >= 1 && n <= 255));
  }
});

test('bit values agree with JavaScript\'s own binary parsing for every octet', () => {
  for (let n = 0; n <= 255; n++) {
    const bits = n.toString(2).padStart(8, '0').split('').map((d) => d === '1');
    assert.equal(bitsToValue(bits), n);
  }
});

test('motion is off in Low-data mode and under reduced motion', () => {
  const fakeWindow = (lowData, reduced) => ({
    document: { documentElement: { classList: { contains: () => lowData } } },
    matchMedia: () => ({ matches: reduced })
  });
  assert.equal(motionAllowed(fakeWindow(false, false)), true);
  assert.equal(motionAllowed(fakeWindow(true, false)), false);
  assert.equal(motionAllowed(fakeWindow(false, true)), false);
});

test('the number game line cannot be misread as a decimal', () => {
  assert.equal(bitStatus(0, 213), 'You have 0, so you need 213 more');
  assert.equal(bitStatus(128, 213), 'You have 128, so you need 85 more');
  assert.equal(bitStatus(240, 213), 'You have 240, which is 27 too many');
  assert.equal(bitStatus(213, 213), 'Got it! 213 is 11010101.');
  for (let value = 0; value <= 255; value++) {
    assert.doesNotMatch(bitStatus(value, 213), /\d\.\s*\d/);
  }
});
