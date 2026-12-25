import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOSSARY,
  LESSONS,
  UNITS,
  cleanProgress,
  joinPunctuation,
  lessonNumber,
  nextLesson,
  splitTerms,
  unitOf
} from '../src/lib/lessons.js';
import { STORIES } from '../src/lib/stories.js';
import { sectionOf } from '../src/lib/navigation.js';
import { calculateSubnet, classifyIpv4, maskToPrefix, parseIpv4 } from '../src/lib/subnetting.js';

const texts = LESSONS.flatMap((lesson) => lesson.cards.flatMap((card) => (card.activity ? [] : [card.text])));
const terms = texts.flatMap((text) => splitTerms(text).filter((piece) => typeof piece !== 'string'));
const lesson = (id) => LESSONS.find((item) => item.id === id);
const answerOf = (question) => question.options[question.answer];

test('text splits into plain words and tappable terms', () => {
  assert.deepEqual(splitTerms('A [[lan]] has [[device|devices]].'), [
    'A ',
    { key: 'lan', text: 'LAN' },
    ' has ',
    { key: 'device', text: 'devices' },
    '.'
  ]);
  assert.deepEqual(splitTerms('No terms here.'), ['No terms here.']);
});

test('punctuation stays with the word before it', () => {
  assert.deepEqual(joinPunctuation(splitTerms('An [[octet]]: 8 [[bit|bits]], so [[lan]] and [[nat]].')), [
    'An ',
    { key: 'octet', text: 'octet', after: ':' },
    ' 8 ',
    { key: 'bit', text: 'bits', after: ',' },
    ' so ',
    { key: 'lan', text: 'LAN', after: '' },
    ' and ',
    { key: 'nat', text: 'NAT', after: '.' }
  ]);
});

test('every tappable word has a meaning and every meaning is used', () => {
  for (const { key } of terms) assert.ok(GLOSSARY[key], `no glossary entry for ${key}`);
  const used = new Set(terms.map((term) => term.key));
  assert.deepEqual(Object.keys(GLOSSARY).filter((key) => !used.has(key)), []);
});

test('the course is numbered by unit, in teaching order', () => {
  assert.deepEqual(UNITS.flatMap((unit) => unit.lessons), LESSONS);
  assert.equal(new Set(UNITS.map((unit) => unit.id)).size, UNITS.length);
  for (const unit of UNITS) assert.ok(unit.title && unit.goal && unit.lessons.length);
  assert.equal(lessonNumber('networks'), '1.1');
  assert.equal(lessonNumber('subnetting'), '2.4');
  assert.equal(unitOf('dns').id, 'services');
  assert.equal(lessonNumber('gone'), '');

  // Ideas are taught before the lessons that rely on them.
  const order = LESSONS.map((item) => item.id);
  for (const [earlier, later] of [
    ['networks', 'devices'],
    ['mac-addresses', 'routing'],
    ['ip-addresses', 'subnet-masks'],
    ['subnet-masks', 'subnetting'],
    ['ports', 'web'],
    ['dns', 'fault-finding']
  ]) {
    assert.ok(order.indexOf(earlier) < order.indexOf(later), `${earlier} before ${later}`);
  }
});

test('each lesson has pages, questions, a recap and somewhere to try it', () => {
  assert.equal(new Set(LESSONS.map((item) => item.id)).size, LESSONS.length);
  for (const item of LESSONS) {
    assert.ok(item.cards.length >= 3, item.id);
    assert.ok(item.quiz.length >= 3, item.id);
    assert.equal(item.recap.length, 3, item.id);
    assert.ok(sectionOf(item.tryIt.page), item.tryIt.page);
    const story = item.tryIt.item?.story;
    if (story) assert.ok(STORIES.some((entry) => entry.id === story), story);
    for (const { options, answer, why, prompt } of item.quiz) {
      assert.ok(prompt && why);
      assert.equal(new Set(options).size, options.length);
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length);
    }
  }
});

test('the right answer is not always in the same place', () => {
  for (const item of LESSONS) {
    assert.ok(new Set(item.quiz.map((question) => question.answer)).size > 1, item.id);
  }
});

test('the subnetting lesson agrees with the subnetting code', () => {
  const [howMany, usable, network, smallest] = lesson('subnetting').quiz;
  const block = calculateSubnet('192.168.1.100', 26);

  assert.equal(2 ** (26 - 24), Number(answerOf(howMany)));
  assert.equal(calculateSubnet('192.168.1.0', 27).usableHosts, Number(answerOf(usable)));
  assert.equal(block.network, answerOf(network));
  assert.equal(block.broadcast, '192.168.1.127');
  const fits = smallest.options
    .map((option) => Number(option.slice(1)))
    .filter((prefix) => calculateSubnet('192.168.1.0', prefix).usableHosts >= 50);
  assert.equal(`/${Math.max(...fits)}`, answerOf(smallest));

  // The table of ways to split a /24.
  const table = lesson('subnetting').cards[1].picture.rows;
  for (const { key, value } of table) {
    const prefix = Number(key.slice(1));
    const [networks, devices] = value.match(/\d+/g).map(Number);
    assert.equal(networks, 2 ** (prefix - 24), key);
    assert.equal(devices, calculateSubnet('192.168.1.0', prefix).usableHosts, key);
  }
});

test('the address answers agree with the subnetting code', () => {
  const [valid, , privacy] = lesson('ip-addresses').quiz;
  assert.deepEqual(valid.options.filter((ip) => parseIpv4(ip) !== null), [answerOf(valid)]);
  assert.deepEqual(
    privacy.options.filter((ip) => classifyIpv4(parseIpv4(ip)).scope.startsWith('Private')),
    [answerOf(privacy)]
  );
});

test('the mask answers agree with the subnetting code', () => {
  const [networkPart, sameNetwork, usable] = lesson('subnet-masks').quiz;
  const prefix = maskToPrefix('255.255.255.0');
  const home = calculateSubnet('192.168.1.20', prefix);

  assert.equal(prefix, 24);
  assert.equal(home.network, `${answerOf(networkPart)}.0`);
  assert.deepEqual(
    sameNetwork.options.filter((ip) => calculateSubnet(ip, prefix).network === home.network),
    [answerOf(sameNetwork)]
  );
  assert.equal(home.usableHosts, Number(answerOf(usable)));
  assert.equal(home.broadcast, '192.168.1.255');
});

test('saved progress survives bad data and keeps lesson order', () => {
  for (const bad of [null, undefined, 'networks', 7, {}]) {
    assert.deepEqual(cleanProgress(bad), []);
  }
  assert.deepEqual(cleanProgress(['subnet-masks', 'gone', 'networks', 'networks']), [
    'networks',
    'subnet-masks'
  ]);
});

test('the next lesson is the first one not finished', () => {
  assert.equal(nextLesson([]).id, 'networks');
  assert.equal(nextLesson(['networks', 'subnet-masks']).id, 'network-types');
  assert.equal(nextLesson(LESSONS.map((item) => item.id)), undefined);
});
