import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOSSARY, LESSONS, cleanProgress, joinPunctuation, nextLesson, splitTerms } from '../src/lib/lessons.js';
import { sectionOf } from '../src/lib/navigation.js';
import { calculateSubnet, classifyIpv4, maskToPrefix, parseIpv4 } from '../src/lib/subnetting.js';

const texts = LESSONS.flatMap((lesson) => lesson.cards.map((card) => card.text));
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

test('each lesson has pages, three questions with one marked answer, and a tool to try', () => {
  assert.equal(new Set(LESSONS.map((item) => item.id)).size, LESSONS.length);
  for (const item of LESSONS) {
    assert.ok(item.cards.length >= 3);
    assert.equal(item.quiz.length, 3);
    assert.ok(sectionOf(item.tryIt.page), item.tryIt.page);
    for (const { options, answer, why, prompt } of item.quiz) {
      assert.ok(prompt && why);
      assert.equal(new Set(options).size, options.length);
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length);
    }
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
  assert.equal(nextLesson(['networks', 'subnet-masks']).id, 'ip-addresses');
  assert.equal(nextLesson(LESSONS.map((item) => item.id)), undefined);
});
