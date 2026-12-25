import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, mergeProgress, readBackup } from '../src/lib/backup.js';
import { MAX_CARDS } from '../src/lib/leitner.js';
import { cleanPlaces, describeStep, lessonLength, stepAfterQuestion } from '../src/lib/lessonPlace.js';
import { LESSONS } from '../src/lib/lessons.js';
import { questionFromSeed } from '../src/lib/practice.js';

// Only the counts matter here: three pages, then three questions.
const lesson = { cards: [1, 2, 3], quiz: [1, 2, 3] };
const card = (level, seed, box = 1, due = 1000) => ({
  id: questionFromSeed(level, seed).id,
  level,
  seed,
  box,
  due
});
const empty = { done: [], places: {}, deck: [], stories: [], results: {}, stars: {} };
const at = (step, solved = [], played = [], slipped = []) => ({ step, solved, played, slipped });

test('a step is named as a page or a question', () => {
  assert.equal(describeStep(lesson, 1), 'page 2');
  assert.equal(describeStep(lesson, 3), 'question 1');
});

test('a lesson finishes only when every question is answered', () => {
  const end = lessonLength(lesson);
  assert.equal(stepAfterQuestion(lesson, 0, [0]), 4);
  assert.equal(stepAfterQuestion(lesson, 2, [2]), 3, 'goes back to a skipped question');
  assert.equal(stepAfterQuestion(lesson, 2, [1, 2]), 3);
  assert.equal(stepAfterQuestion(lesson, 0, [0, 1, 2]), end);
  assert.equal(stepAfterQuestion(lesson, 2, [0, 1, 2]), end);
});

test('saved places that no longer fit a lesson are dropped', () => {
  for (const bad of [null, 'x', 7, [], { networks: null }, { networks: { step: 1.5 } }]) {
    assert.deepEqual(cleanPlaces(bad), {});
  }
  assert.deepEqual(cleanPlaces({ networks: { step: 99 }, gone: { step: 1 } }), {});
  assert.deepEqual(cleanPlaces({ networks: { step: 0, solved: [] } }), {});
  assert.deepEqual(cleanPlaces({ networks: { step: 4, solved: [2, 0, 0, 9, 'a'] } }), {
    networks: at(4, [0, 2])
  });
});

test('a backup code restores the same progress', () => {
  const progress = {
    done: ['networks'],
    places: { 'ip-addresses': at(3, [0]) },
    deck: [card('a', 12345, 2, 1700000000000), card('b', 42), card('c', 7, 5)],
    stories: ['one-site-fails'],
    results: { networks: '101', 'level-b': '0' },
    stars: { networks: 2 }
  };
  const code = makeBackup(progress);

  assert.match(code, /^NETLAB1\.[A-Za-z0-9+/=]+$/);
  assert.deepEqual(readBackup(code), progress);
  // Chat apps may add spaces or wrap long lines.
  assert.deepEqual(readBackup(`  ${code.slice(0, 20)}\n${code.slice(20)} \n`), progress);
  assert.deepEqual(readBackup(makeBackup(empty)), empty);
});

test('a damaged or foreign code is refused', () => {
  const code = makeBackup({ ...empty, done: ['networks'] });
  for (const bad of ['', 'hello', 'NETLAB1.', 'NETLAB1.!!!', code.slice(0, -5), code.slice(8), null]) {
    assert.equal(readBackup(bad), null, String(bad));
  }
  assert.equal(readBackup(`NETLAB1.${btoa('{"done":[]}')}`), null);
});

test('cards with impossible values are left out of a restore', () => {
  const cards = [['z', 1, 1, 0], ['a', 'x', 1, 0], ['a', 5, 9, 0], ['a', 6, 1, 0]];
  const code = `NETLAB1.${btoa(JSON.stringify({ done: [], places: {}, cards }))}`;
  assert.deepEqual(readBackup(code).deck.map((item) => item.seed), [6]);
});

test('restoring adds to what is here and removes nothing', () => {
  const here = {
    done: ['subnet-masks'],
    places: { networks: at(4, [0]) },
    deck: [card('a', 1, 4), card('a', 2, 1)],
    stories: ['names-fail'],
    results: { networks: '11', 'level-a': '1' },
    stars: { networks: 2 }
  };
  const restored = {
    done: ['networks'],
    places: { networks: at(2, [1]) },
    deck: [card('a', 1, 2), card('a', 2, 3), card('a', 3, 1)],
    stories: ['no-site-opens'],
    results: { networks: '000', troubleshooting: '0' },
    stars: { networks: 3 }
  };
  const merged = mergeProgress(here, restored);

  assert.deepEqual(merged.done, ['networks', 'subnet-masks']);
  assert.deepEqual(merged.places, { networks: at(4, [0, 1]) });
  assert.deepEqual(merged.deck.map((item) => [item.seed, item.box]), [[1, 4], [2, 3], [3, 1]]);
  assert.deepEqual(merged.stories, ['no-site-opens', 'names-fail']);
  assert.deepEqual(merged.results, { networks: '000', 'level-a': '1', troubleshooting: '0' });
  assert.deepEqual(merged.stars, { networks: 3 });
  assert.deepEqual(mergeProgress(here, empty), here);
});

test('a merged review list stays within its limit', () => {
  const deck = (from) => Array.from({ length: 150 }, (_, i) => card('a', from + i));
  const merged = mergeProgress({ ...empty, deck: deck(0) }, { ...empty, deck: deck(1000) });
  assert.equal(merged.deck.length, MAX_CARDS);
});

test('a code made before the stories existed still restores', () => {
  const old = `NETLAB1.${btoa('{"done":["networks"],"places":{},"cards":[]}')}`;
  assert.deepEqual(readBackup(old), { ...empty, done: ['networks'] });
});
