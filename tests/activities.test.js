import test from 'node:test';
import assert from 'node:assert/strict';
import { activitySteps, shuffle, starsFor } from '../src/lib/activities.js';
import { makeBackup, mergeProgress, readBackup } from '../src/lib/backup.js';
import { cleanPlaces } from '../src/lib/lessonPlace.js';
import { LESSONS } from '../src/lib/lessons.js';
import { cleanStars, mergeStars, totalStars } from '../src/lib/stars.js';
import { calculateSubnet, classifyIpv4, parseIpv4 } from '../src/lib/subnetting.js';

const activities = LESSONS.flatMap((lesson) =>
  lesson.cards.flatMap((card) => (card.activity ? [{ id: lesson.id, ...card.activity }] : []))
);
const activity = (id, type) => activities.find((item) => item.id === id && item.type === type);
const unique = (list) => new Set(list).size === list.length;

test('every lesson has a hook and at least one game', () => {
  for (const lesson of LESSONS) {
    assert.ok(lesson.hook, lesson.id);
    assert.ok(activitySteps(lesson).length >= 1, lesson.id);
  }
});

test('every game can be completed and has only one right answer', () => {
  for (const item of activities) {
    assert.ok(item.prompt && item.done, item.id);
    if (item.type === 'order') {
      assert.ok(item.items.length >= 3 && unique(item.items), item.id);
    } else if (item.type === 'match') {
      assert.ok(item.pairs.length >= 3, item.id);
      assert.ok(unique(item.pairs.map(([left]) => left)), item.id);
      assert.ok(unique(item.pairs.map(([, right]) => right)), item.id);
    } else {
      assert.equal(item.type, 'sort', item.id);
      assert.ok(unique(item.items.map(([label]) => label)), item.id);
      const used = new Set(item.items.map(([, group]) => group));
      assert.deepEqual([...used].sort(), item.groups.map((_, index) => index), item.id);
    }
  }
});

test('the private or public game agrees with the address code', () => {
  for (const [ip, group] of activity('ip-addresses', 'sort').items) {
    const isPrivate = classifyIpv4(parseIpv4(ip)).scope.startsWith('Private');
    assert.equal(group, isPrivate ? 0 : 1, ip);
  }
});

test('the near or far game agrees with the subnetting code', () => {
  const home = calculateSubnet('192.168.1.20', 24).network;
  for (const [ip, group] of activity('subnet-masks', 'sort').items) {
    assert.equal(group, calculateSubnet(ip, 24).network === home ? 0 : 1, ip);
  }
});

test('the find the block game agrees with the subnetting code', () => {
  for (const [ip, network] of activity('subnetting', 'match').pairs) {
    assert.equal(calculateSubnet(ip, 26).network, network, ip);
  }
});

test('the router game sends each packet the right way', () => {
  for (const [ip, group] of activity('routing', 'sort').items) {
    const block = calculateSubnet(ip, 24).network;
    const expected = block === '192.168.1.0' ? 0 : block === '192.168.2.0' ? 1 : 2;
    assert.equal(group, expected, ip);
  }
});

test('a shuffle keeps every item and never returns the answer order', () => {
  const items = ['a', 'b', 'c', 'd'];
  const still = () => 0.999999; // swaps each item with itself
  assert.notDeepEqual(shuffle(items, still), items);
  assert.deepEqual([...shuffle(items, still)].sort(), items);
  assert.deepEqual([...shuffle(items, () => 0)].sort(), items);
  assert.deepEqual(items, ['a', 'b', 'c', 'd'], 'the original is untouched');
  assert.deepEqual(shuffle(['only']), ['only']);
});

test('stars reward playing the games and getting things first time', () => {
  const lesson = LESSONS.find((item) => item.id === 'ports');
  const played = activitySteps(lesson);
  assert.equal(starsFor(lesson, { played, slipped: [] }), 3);
  assert.equal(starsFor(lesson, { played, slipped: [1, 2] }), 2);
  assert.equal(starsFor(lesson, { played, slipped: [1, 2, 3] }), 1);
  assert.equal(starsFor(lesson, { played: played.slice(1), slipped: [] }), 1, 'a game was skipped');
});

test('saved stars are checked, and the best is kept', () => {
  assert.deepEqual(cleanStars({ dns: 3, web: 4, wifi: '2', gone: 1 }), { dns: 3 });
  for (const bad of [null, 'x', 7, []]) assert.deepEqual(cleanStars(bad), {});
  const merged = mergeStars({ dns: 3, web: 1 }, { dns: 1, web: 2, wifi: 2 });
  assert.deepEqual(merged, { dns: 3, web: 2, wifi: 2 });
  assert.equal(totalStars(merged), 7);
});

test('games played half way through a lesson are saved and backed up', () => {
  const place = { step: 1, solved: [], played: [0, 99], slipped: [0] };
  assert.deepEqual(cleanPlaces({ dns: place }).dns.played, [0]);

  const empty = { done: [], places: {}, deck: [], stories: [], results: {}, stars: {} };
  const here = { ...empty, places: cleanPlaces({ dns: place }), stars: { web: 2 } };
  assert.deepEqual(readBackup(makeBackup(here)), here);

  const other = { ...empty, places: cleanPlaces({ dns: { step: 3, played: [1], slipped: [2] } }) };
  const merged = mergeProgress(here, other);
  assert.deepEqual(merged.places.dns, { step: 3, solved: [], played: [0, 1], slipped: [0, 2] });
  assert.deepEqual(merged.stars, { web: 2 });
});
