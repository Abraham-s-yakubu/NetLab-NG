/**
 * First-try results by topic, to find weak ones. Each topic keeps a string of
 * its latest answers, oldest first: '1' right, '0' wrong. All functions except
 * recordResult are pure.
 */
import { LESSONS } from './lessons.js';
import { readJson, writeJson } from './storage.js';

export const RESULTS_KEY = 'netlab-results-v1';
export const KEEP = 10;
/** Fewer answers than this say too little to call a topic weak or strong. */
export const ENOUGH = 3;
const PASS = 0.7;

export const TOPICS = [
  ...LESSONS.map((lesson) => ({
    id: lesson.id,
    label: lesson.title,
    page: 'lessons',
    item: { lesson: lesson.id }
  })),
  { id: 'level-a', label: 'Network and broadcast', page: 'questions', item: { level: 'a' } },
  { id: 'level-b', label: 'Hosts and masks', page: 'questions', item: { level: 'b' } },
  { id: 'level-c', label: 'Splitting into subnets', page: 'questions', item: { level: 'c' } },
  { id: 'troubleshooting', label: 'Troubleshooting', page: 'fix' }
];

/** Saved results may be missing, edited or from an older version. */
export function cleanResults(saved) {
  const results = {};
  for (const { id } of TOPICS) {
    const answers = saved?.[id];
    if (typeof answers === 'string' && /^[01]+$/.test(answers)) {
      results[id] = answers.slice(-KEEP);
    }
  }
  return results;
}

export function addResult(results, topic, right) {
  return cleanResults({ ...results, [topic]: `${results[topic] ?? ''}${right ? 1 : 0}` });
}

/** Every topic with its score and a status: new, started, weak or good. */
export function summarise(results) {
  return TOPICS.map((topic) => {
    const answers = results[topic.id] ?? '';
    const total = answers.length;
    const right = answers.split('1').length - 1;
    let status = 'new';
    if (total >= ENOUGH) status = right / total < PASS ? 'weak' : 'good';
    else if (total) status = 'started';
    return { ...topic, right, total, status };
  });
}

/** For a restore: each topic keeps whichever history is longer. */
export function mergeResults(here, restored) {
  const merged = { ...here };
  for (const [id, answers] of Object.entries(restored)) {
    if (answers.length > (merged[id]?.length ?? 0)) merged[id] = answers;
  }
  return cleanResults(merged);
}

export function recordResult(storage, topic, right) {
  const results = cleanResults(readJson(storage, RESULTS_KEY, {}));
  writeJson(storage, RESULTS_KEY, addResult(results, topic, right));
}
