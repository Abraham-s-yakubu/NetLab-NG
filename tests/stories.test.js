import test from 'node:test';
import assert from 'node:assert/strict';
import { STORIES, STORY_PARTS, cleanSolved, marksAfter } from '../src/lib/stories.js';
import { classifyIpv4, parseIpv4 } from '../src/lib/subnetting.js';

const partIds = STORY_PARTS.map((part) => part.id);

test('every stage has one best check and explains all of them', () => {
  assert.equal(new Set(STORIES.map((story) => story.id)).size, STORIES.length);
  for (const story of STORIES) {
    assert.ok(['phone', 'laptop'].includes(story.device));
    assert.ok(story.cause && story.fix && story.takeaway && story.stages.length >= 2);
    for (const { choices } of story.stages) {
      assert.equal(choices.filter((choice) => choice.good).length, 1);
      assert.equal(new Set(choices.map((choice) => choice.label)).size, choices.length);
      assert.ok(choices.every((choice) => choice.why.length > 0));
    }
  }
});

test('the best check is not always in the same position', () => {
  const positions = STORIES.flatMap((story) =>
    story.stages.map((stage) => stage.choices.findIndex((choice) => choice.good))
  );
  assert.deepEqual([...new Set(positions)].sort(), [0, 1, 2]);
});

test('each story narrows down to exactly one faulty part', () => {
  for (const story of STORIES) {
    const seen = {};
    for (const { marks } of story.stages) {
      for (const [part, mark] of Object.entries(marks)) {
        assert.ok(partIds.includes(part) && ['ok', 'fault'].includes(mark), story.id);
        // A later step may find the fault in a part that looked fine, never the reverse.
        assert.notEqual(seen[part], 'fault', story.id);
        seen[part] = mark;
      }
    }
    const final = marksAfter(story, story.stages.length);
    assert.equal(Object.values(final).filter((mark) => mark === 'fault').length, 1, story.id);
    assert.deepEqual(marksAfter(story, 0), {});
  }
});

test('the addresses in the DHCP story mean what it says', () => {
  const scope = (ip) => classifyIpv4(parseIpv4(ip)).scope;
  assert.match(scope('169.254.23.5'), /link-local|apipa/i);
  assert.match(scope('192.168.1.34'), /^Private/);
});

test('solved stories survive bad saved data', () => {
  for (const bad of [null, 'names-fail', 3, {}]) assert.deepEqual(cleanSolved(bad), []);
  assert.deepEqual(cleanSolved(['names-fail', 'gone', 'no-site-opens', 'names-fail']), [
    'no-site-opens',
    'names-fail'
  ]);
});
