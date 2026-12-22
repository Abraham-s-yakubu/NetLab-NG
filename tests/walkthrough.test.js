import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NODES,
  PHASES,
  STEPS,
  firstStepOfPhase
} from '../src/lib/websiteWalkthrough.js';

const byId = (id) => STEPS.find((step) => step.id === id);

test('stages run in the order DNS, TCP, TLS, HTTP without interleaving', () => {
  const order = STEPS.map((step) => step.phase).filter((p, i, all) => p !== all[i - 1]);
  assert.deepEqual(order, ['dns', 'tcp', 'tls', 'http']);
  assert.deepEqual(order, PHASES.map((phase) => phase.id));
  assert.deepEqual(PHASES.map((phase) => firstStepOfPhase(phase.id)), [0, 2, 5, 8]);
});

test('every step has its text and a unique id', () => {
  const textFields = ['chip', 'title', 'message', 'detail', 'explanation', 'canGoWrong'];
  for (const step of STEPS) {
    for (const field of textFields) {
      assert.ok(step[field]?.trim(), `${step.id} is missing ${field}`);
    }
  }
  assert.equal(new Set(STEPS.map((step) => step.id)).size, STEPS.length);
});

test('every message goes between the phone and one other machine', () => {
  for (const step of STEPS) {
    assert.ok(NODES[step.from] && NODES[step.to], `${step.id} names an unknown machine`);
    assert.equal([step.from, step.to].filter((n) => n === 'phone').length, 1, step.id);
    const other = step.from === 'phone' ? step.to : step.from;
    assert.equal(other, step.phase === 'dns' ? 'dns' : 'server', step.id);
  }
});

test('the TCP handshake numbers acknowledge each other', () => {
  const syn = byId('tcp-syn');
  const synAck = byId('tcp-syn-ack');
  const ack = byId('tcp-ack');

  assert.equal(synAck.tcp.ack, syn.tcp.seq + 1);
  assert.equal(ack.tcp.seq, syn.tcp.seq + 1);
  assert.equal(ack.tcp.ack, synAck.tcp.seq + 1);

  // The numbers written in the message text must be the same ones.
  for (const step of [syn, synAck, ack]) {
    for (const [name, value] of Object.entries(step.tcp)) {
      assert.ok(step.message.includes(`${name}=${value}`), `${step.id} text disagrees`);
    }
  }
});

test('the DNS answer gives the address the phone then connects to', () => {
  assert.ok(byId('dns-answer').message.includes(NODES.server.address));
});

test('nothing is shown as encrypted before the server proves its identity', () => {
  const firstEncrypted = STEPS.findIndex((step) => step.encrypted);
  assert.equal(STEPS[firstEncrypted].id, 'tls-server-hello');
  assert.ok(STEPS.slice(firstEncrypted).every((step) => step.encrypted));
});
