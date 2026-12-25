import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS } from '../src/lib/resources.js';

const items = GROUPS.flatMap((group) => group.items);

test('every resource is described and links safely', () => {
  for (const item of items) {
    assert.ok(item.title && item.by && item.about, item.url);
    assert.ok(['Beginner', 'Next step', 'Advanced'].includes(item.level), item.title);
    const url = new URL(item.url);
    assert.equal(url.protocol, 'https:', item.url);
    assert.equal(url.username + url.password, '', item.url);
  }
});

test('no link is listed twice or carries tracking tags', () => {
  assert.equal(new Set(items.map((item) => item.url)).size, items.length);
  for (const item of items) {
    for (const name of new URL(item.url).searchParams.keys()) {
      assert.doesNotMatch(name, /^(utm_|si$|ref$|fbclid$|aff)/, item.url);
    }
  }
});

test('video links are marked as using a lot of data', () => {
  for (const item of GROUPS.find((group) => group.id === 'video').items) {
    assert.equal(item.heavy, true, item.title);
  }
});
