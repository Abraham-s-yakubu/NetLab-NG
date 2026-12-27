import { test } from 'node:test';
import assert from 'node:assert/strict';

import { expandFrom } from '../src/lib/motion.js';

function fakeWindow({ lowData = false, reduced = false, transitions = true } = {}) {
  const calls = [];
  const document = {
    documentElement: { classList: { contains: (name) => name === 'low-data' && lowData } }
  };
  if (transitions) {
    document.startViewTransition = (callback) => {
      calls.push('capture');
      callback();
      return { ready: Promise.resolve() };
    };
  }
  return { calls, document, matchMedia: () => ({ matches: reduced }) };
}

function fakeElement(calls) {
  return {
    classList: {
      add: (name) => calls.push(`add ${name}`),
      remove: (name) => calls.push(`remove ${name}`)
    }
  };
}

test('the tapped element is named before the capture and released before the update', () => {
  const win = fakeWindow();
  expandFrom(fakeElement(win.calls), () => win.calls.push('update'), win);
  assert.deepEqual(win.calls, ['add expand-source', 'capture', 'remove expand-source', 'update']);
});

test('with motion off or unsupported, only the update happens', () => {
  for (const options of [{ lowData: true }, { reduced: true }, { transitions: false }]) {
    const win = fakeWindow(options);
    expandFrom(fakeElement(win.calls), () => win.calls.push('update'), win);
    assert.deepEqual(win.calls, ['update'], JSON.stringify(options));
  }
});
