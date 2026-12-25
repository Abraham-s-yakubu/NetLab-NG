import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStep } from '../src/lib/nextStep.js';
import { sectionOf } from '../src/lib/navigation.js';
import { LESSONS } from '../src/lib/lessons.js';
import { KEEP, TOPICS, addResult, cleanResults, mergeResults, summarise } from '../src/lib/results.js';
import { loadProgress, saveProgress } from '../src/lib/savedProgress.js';
import { STORIES } from '../src/lib/stories.js';

const topic = (results, id) => summarise(results).find((item) => item.id === id);
const allLessons = LESSONS.map((lesson) => lesson.id);
const fresh = { done: [], places: {}, deck: [], stories: [], results: {}, stars: {} };
const finished = { ...fresh, done: allLessons };

function memory() {
  const data = new Map();
  return () => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  });
}

test('every topic leads to a real page', () => {
  assert.equal(new Set(TOPICS.map((item) => item.id)).size, TOPICS.length);
  for (const item of TOPICS) assert.ok(sectionOf(item.page), item.id);
});

test('only the latest answers are kept', () => {
  let results = {};
  for (let i = 0; i < KEEP; i++) results = addResult(results, 'level-a', false);
  for (let i = 0; i < KEEP - 2; i++) results = addResult(results, 'level-a', true);
  assert.equal(results['level-a'], '0011111111');
  assert.equal(topic(results, 'level-a').status, 'good');
});

test('a topic is weak only with enough answers and under 70 percent', () => {
  assert.equal(topic({}, 'networks').status, 'new');
  assert.equal(topic({ networks: '00' }, 'networks').status, 'started');
  assert.equal(topic({ networks: '110' }, 'networks').status, 'weak'); // 67%
  assert.equal(topic({ networks: '1111111000' }, 'networks').status, 'good'); // 70%
});

test('bad saved results are dropped', () => {
  for (const bad of [null, 'x', 4, []]) assert.deepEqual(cleanResults(bad), {});
  assert.deepEqual(cleanResults({ networks: '12', 'level-a': 1, gone: '1', 'level-b': '' }), {});
});

test('a restore keeps the longer history of each topic', () => {
  assert.deepEqual(
    mergeResults({ networks: '1', 'level-a': '00' }, { networks: '000', 'level-a': '1', 'level-b': '1' }),
    { networks: '000', 'level-a': '00', 'level-b': '1' }
  );
});

test('saving and loading gives back the same progress', () => {
  const storage = memory();
  assert.deepEqual(loadProgress(storage), fresh);
  const progress = { ...finished, stories: [STORIES[0].id], results: { networks: '10' } };
  saveProgress(storage, progress);
  assert.deepEqual(loadProgress(storage), progress);
});

test('the next step follows the learning path', () => {
  const card = { id: 'x', level: 'a', seed: 1, box: 1, due: 500 };

  assert.deepEqual(nextStep(fresh, 1000).item, { lesson: allLessons[0] });

  const halfway = { ...fresh, places: { 'ip-addresses': { step: 1, solved: [], played: [], slipped: [] } }, deck: [card] };
  assert.deepEqual(nextStep(halfway, 1000).item, { lesson: 'ip-addresses' });
  assert.match(nextStep(halfway, 1000).why, /page 2/);

  assert.equal(nextStep({ ...fresh, deck: [card] }, 1000).page, 'review');
  assert.equal(nextStep({ ...fresh, deck: [card] }, 100).page, 'lessons', 'not due yet');

  const weak = { ...finished, results: { 'level-a': '100', 'level-b': '000', networks: '111' } };
  assert.deepEqual(nextStep(weak, 0).item, { level: 'b' }, 'the weakest topic first');

  assert.deepEqual(nextStep(finished, 0).item, { story: STORIES[0].id });
  const all = { ...finished, stories: STORIES.map((story) => story.id) };
  assert.equal(nextStep(all, 0).page, 'questions');
});
