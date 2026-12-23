import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRng,
  generateQuestion,
  checkAnswer,
  questionFromSeed
} from '../src/lib/practice.js';
import { formatIpv4, prefixToMaskInt } from '../src/lib/subnetting.js';

test('generateQuestion produces valid self-consistent questions across levels A, B, and C', () => {
  const rng = createRng(20261221);

  for (const level of ['a', 'b', 'c']) {
    for (let i = 0; i < 60; i++) {
      const q = generateQuestion(level, rng);
      assert.equal(q.level, level);
      assert.ok(q.id && q.prompt && q.topic && q.hint);
      assert.ok(Array.isArray(q.steps) && q.steps.length >= 2, `Missing worked steps for ${q.id}`);

      if (q.kind === 'vlsm') {
        const rightMap = {};
        const wrongMap = {};
        for (const alloc of q.vlsm.allocations) {
          rightMap[alloc.name] = alloc.subnet.cidr;
          wrongMap[alloc.name] = '192.168.0.0/30';
        }
        assert.equal(checkAnswer(q, rightMap).correct, true, `Self-check failed for ${q.id}`);
        assert.equal(checkAnswer(q, wrongMap).correct, false, `Wrong VLSM passed for ${q.id}`);
      } else {
        assert.equal(checkAnswer(q, q.answer).correct, true, `Self-check failed for ${q.id}`);
        if (q.kind === 'prefix-or-mask') {
          const p = Number(q.answer.replace('/', ''));
          const mask = formatIpv4(prefixToMaskInt(p));
          assert.equal(checkAnswer(q, mask).correct, true, `Mask equivalence failed for ${q.id}`);
          assert.equal(checkAnswer(q, String(p)).correct, true, `Bare prefix failed for ${q.id}`);
          const wrongPrefix = p === 30 ? 29 : p + 1;
          assert.equal(checkAnswer(q, `/${wrongPrefix}`).correct, false);
        }
        if (q.kind === 'ip') {
          assert.equal(checkAnswer(q, '999.999.999.999').invalidFormat, true);
          assert.equal(checkAnswer(q, '0.0.0.0').correct, q.answer === '0.0.0.0');
        }
        if (q.kind === 'number') {
          const n = Number(q.answer);
          assert.equal(checkAnswer(q, n.toLocaleString('en-US')).correct, true);
          assert.equal(checkAnswer(q, String(n + 2)).correct, false);
          assert.equal(checkAnswer(q, 'abc').invalidFormat, true);
        }
      }
    }
  }
});

test('createRng produces deterministic sequences for the same seed', () => {
  const r1 = createRng(42);
  const r2 = createRng(42);
  const q1 = generateQuestion('a', r1);
  const q2 = generateQuestion('a', r2);
  assert.equal(q1.id, q2.id);
  assert.equal(q1.answer, q2.answer);
});

test('level A includes /31 and /32 edge cases over multiple seeds', () => {
  const rng = createRng(99);
  const prefixes = new Set();
  for (let i = 0; i < 200; i++) {
    const q = generateQuestion('a', rng);
    prefixes.add(q.meta.prefix);
  }
  assert.ok(prefixes.has(31), 'Expected level A to generate /31 edge cases');
  assert.ok(prefixes.has(32), 'Expected level A to generate /32 edge cases');
});

test('saved review cards still rebuild the same questions', () => {
  // [seed, id] pairs recorded before the worked steps were rewritten.
  const pinned = [
    [0, 'a-network-10.36.113.139-16'],
    [16, 'a-broadcast-192.168.94.87-20'],
    [13, 'a-broadcast-10.12.9.2-24'],
    [11, 'a-broadcast-172.25.205.137-26'],
    [10, 'a-broadcast-192.168.193.117-31'],
    [24, 'a-network-10.22.127.30-32']
  ];
  for (const [seed, id] of pinned) assert.equal(questionFromSeed('a', seed).id, id);
});

test('/16 and /24 are explained with whole octets, not a block size of 1', () => {
  for (let seed = 0; seed < 2000; seed++) {
    const q = questionFromSeed('a', seed);
    const { prefix, subnet } = q.meta;
    if (prefix !== 16 && prefix !== 24) continue;
    const text = [q.hint, ...q.steps].join(' ');
    assert.doesNotMatch(text, /Block size|256/, q.id);
    assert.ok(text.includes(`to 0 → ${subnet.network}.`), q.id);
    assert.ok(text.includes(`to 255 → ${subnet.broadcast}.`), q.id);
  }
});

test('no worked step points past 255', () => {
  let lastBlocks = 0;
  for (let seed = 0; seed < 4000; seed++) {
    const q = questionFromSeed('a', seed);
    assert.doesNotMatch(q.steps.join(' '), /starts at (25[6-9]|2[6-9]\d|[3-9]\d\d)\b/, q.id);
    if (q.steps.some((step) => step.startsWith('This is the last block'))) {
      lastBlocks++;
      const octet = Number(q.steps[3].match(/octet (\d)/)[1]);
      assert.equal(q.meta.subnet.broadcast.split('.')[octet - 1], '255', q.id);
    }
  }
  assert.ok(lastBlocks > 0);
});
