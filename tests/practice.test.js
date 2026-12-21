import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng, generateQuestion, checkAnswer } from '../src/lib/practice.js';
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
