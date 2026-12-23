import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_DAYS,
  MAX_CARDS,
  addMiss,
  boxCounts,
  dayAfter,
  dueCards,
  gradeCard,
  nextDue,
  parseDeck,
  postponeCard
} from '../src/lib/leitner.js';
import { generateQuestion, hasAnswer, questionFromSeed } from '../src/lib/practice.js';
import { readJson, writeJson } from '../src/lib/storage.js';

// Local time, late in the evening, to check that intervals count calendar days.
const NOW = new Date(2026, 11, 23, 22, 30).getTime();
const miss = (id, deck = [], now = NOW) => addMiss(deck, { id, level: 'a', seed: 1 }, now);

test('a missed question is due at once in box 1', () => {
  const deck = miss('q1');
  assert.deepEqual(deck, [{ id: 'q1', level: 'a', seed: 1, box: 1, due: NOW }]);
  assert.equal(dueCards(deck, NOW).length, 1);
});

test('right answers climb the boxes on the worked schedule, then retire the card', () => {
  let deck = miss('q1');
  const expectedDates = [24, 26, 30, 37]; // December 2026: +1, +3, +7, +14 days
  for (const [index, date] of expectedDates.entries()) {
    deck = gradeCard(deck, 'q1', true, NOW);
    assert.equal(deck[0].box, index + 2);
    assert.equal(deck[0].due, new Date(2026, 11, date).getTime());
  }
  assert.deepEqual(gradeCard(deck, 'q1', true, NOW), []);
});

test('a card due tomorrow is due just after midnight', () => {
  const deck = gradeCard(miss('q1'), 'q1', true, NOW);
  assert.equal(dueCards(deck, new Date(2026, 11, 23, 23, 59).getTime()).length, 0);
  assert.equal(dueCards(deck, new Date(2026, 11, 24, 0, 1).getTime()).length, 1);
  assert.equal(nextDue(deck), dayAfter(NOW, BOX_DAYS[2]));
});

test('a wrong answer or a repeat miss returns the card to box 1 without duplicates', () => {
  const climbed = gradeCard(gradeCard(miss('q1'), 'q1', true, NOW), 'q1', true, NOW);
  assert.equal(gradeCard(climbed, 'q1', false, NOW)[0].box, 1);
  const again = miss('q1', climbed);
  assert.equal(again.length, 1);
  assert.equal(again[0].box, 1);
});

test('due cards come oldest first and a skipped card goes to the back', () => {
  let deck = miss('old', [], NOW - 2000);
  deck = miss('new', deck, NOW - 1000);
  assert.deepEqual(dueCards(deck, NOW).map((c) => c.id), ['old', 'new']);
  assert.deepEqual(dueCards(postponeCard(deck, 'old', NOW), NOW).map((c) => c.id), ['new', 'old']);
});

test('a full deck drops the best-known card', () => {
  let deck = [];
  for (let i = 0; i < MAX_CARDS; i++) deck = miss(`q${i}`, deck);
  deck = gradeCard(deck, 'q7', true, NOW);
  deck = miss('extra', deck);
  assert.equal(deck.length, MAX_CARDS);
  assert.equal(deck.some((c) => c.id === 'q7'), false);
  assert.equal(deck.some((c) => c.id === 'extra'), true);
});

test('box counts and an empty deck', () => {
  assert.deepEqual(boxCounts(gradeCard(miss('b', miss('a')), 'a', true, NOW)), [1, 1, 0, 0, 0]);
  assert.equal(nextDue([]), null);
});

test('damaged stored data is ignored', () => {
  const good = miss('q1')[0];
  const bad = [null, 7, { ...good, box: 9 }, { ...good, level: 'z' }, { ...good, seed: 'x' }];
  assert.deepEqual(parseDeck([good, ...bad]), [good]);
  assert.deepEqual(parseDeck({ not: 'a list' }), []);
});

test('storage that is blocked or holds bad JSON never throws', () => {
  const blocked = () => {
    throw new Error('SecurityError');
  };
  assert.equal(readJson(blocked, 'k', 'fallback'), 'fallback');
  assert.doesNotThrow(() => writeJson(blocked, 'k', 1));
  assert.equal(readJson(() => ({ getItem: () => '{oops' }), 'k', 'fallback'), 'fallback');
});

test('a saved seed rebuilds exactly the same question', () => {
  for (const level of ['a', 'b', 'c']) {
    for (let seed = 0; seed < 100; seed++) {
      const first = questionFromSeed(level, seed);
      const second = questionFromSeed(level, seed);
      assert.equal(second.id, first.id);
      assert.equal(second.prompt, first.prompt);
      assert.deepEqual(second.steps, first.steps);
      assert.deepEqual(second.requirements, first.requirements);
    }
  }
});

test('empty answers are not treated as answers', () => {
  const single = generateQuestion('a');
  assert.equal(hasAnswer(single, ''), false);
  assert.equal(hasAnswer(single, '   '), false);
  assert.equal(hasAnswer(single, '10.0.0.0'), true);
  assert.equal(hasAnswer({ kind: 'vlsm' }, {}), false);
  assert.equal(hasAnswer({ kind: 'vlsm' }, { Lagos: ' ' }), false);
  assert.equal(hasAnswer({ kind: 'vlsm' }, { Lagos: '10.0.0.0/26' }), true);
});
