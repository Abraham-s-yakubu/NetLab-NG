import test from 'node:test';
import assert from 'node:assert/strict';
import { BlockList } from 'node:net';
import {
  ADDRESS_RANGES,
  LAYER_GROUPS,
  PORTS,
  rangeForAddress,
  searchReference
} from '../src/lib/reference.js';

const numbers = (query) => searchReference(query).ports.map((p) => p.number);

test('ports are unique, in order and well-formed', () => {
  const list = PORTS.map((p) => p.number);
  assert.deepEqual(list, [...new Set(list)].sort((a, b) => a - b));
  assert.ok(list.every((n) => Number.isInteger(n) && n > 0 && n <= 65535));
});

test('ports students are examined on have the right service', () => {
  const byNumber = Object.fromEntries(PORTS.map((p) => [p.number, p.name]));
  const known = {
    22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 80: 'HTTP', 110: 'POP3',
    123: 'NTP', 143: 'IMAP', 161: 'SNMP', 443: 'HTTPS', 3389: 'RDP'
  };
  for (const [number, name] of Object.entries(known)) assert.equal(byNumber[number], name);
});

test('the OSI layers run from 7 down to 1 inside four TCP/IP layers', () => {
  assert.equal(LAYER_GROUPS.length, 4);
  assert.deepEqual(
    LAYER_GROUPS.flatMap((g) => g.osi.map((l) => l.number)),
    [7, 6, 5, 4, 3, 2, 1]
  );
});

test('range limits match worked examples', () => {
  const limits = Object.fromEntries(ADDRESS_RANGES.map((r) => [r.cidr, [r.first, r.last]]));
  assert.deepEqual(limits['10.0.0.0/8'], ['10.0.0.0', '10.255.255.255']);
  assert.deepEqual(limits['172.16.0.0/12'], ['172.16.0.0', '172.31.255.255']);
  assert.deepEqual(limits['100.64.0.0/10'], ['100.64.0.0', '100.127.255.255']);
  assert.deepEqual(limits['224.0.0.0/4'], ['224.0.0.0', '239.255.255.255']);
});

test('rangeForAddress agrees with Node\'s own subnet matching', () => {
  const lists = ADDRESS_RANGES.map((r) => {
    const list = new BlockList();
    list.addSubnet(r.cidr.split('/')[0], r.prefix);
    return { r, list };
  });
  const step = (ip, by) => {
    const n = (ip.split('.').reduce((a, o) => a * 256 + Number(o), 0) + by + 2 ** 32) % 2 ** 32;
    return [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
  };

  // Both edges of every range, their neighbours, and a spread of other addresses.
  const samples = ADDRESS_RANGES.flatMap((r) => [
    step(r.first, -1), r.first, r.last, step(r.last, 1)
  ]);
  for (let i = 0; i < 5000; i++) samples.push(step('0.0.0.0', Math.imul(i + 1, 2654435761) >>> 0));

  for (const ip of samples) {
    const expected = lists
      .filter(({ list }) => list.check(ip))
      .sort((a, b) => b.r.prefix - a.r.prefix)[0]?.r ?? null;
    assert.equal(rangeForAddress(ip), expected, ip);
  }
});

test('search matches the start of words', () => {
  assert.deepEqual(numbers('443'), [443]);
  assert.deepEqual(numbers('44'), [443, 445]);
  assert.deepEqual(numbers('  SSH '), [22]);
  assert.deepEqual(numbers('smtp 587'), [587]);
  assert.deepEqual(numbers('tp'), []);
  assert.equal(numbers('').length, PORTS.length);
});

test('search finds layers and ranges', () => {
  const layer3 = searchReference('layer 3').layers;
  assert.deepEqual(layer3.flatMap((g) => g.osi.map((l) => l.name)), ['Network']);
  assert.ok(searchReference('192.168').ranges.some((r) => r.cidr === '192.168.0.0/16'));
  assert.equal(searchReference('loopback').ranges.length, 1);
});

test('a full address is answered with the range holding it', () => {
  assert.equal(searchReference('172.20.1.5').address.range.cidr, '172.16.0.0/12');
  assert.equal(searchReference('172.32.0.1').address.range, null);
  assert.equal(searchReference('255.255.255.255').address.range.name, 'Limited broadcast');
  assert.deepEqual(searchReference('8.8.8.8').ranges, []);
});

test('nonsense finds nothing', () => {
  const result = searchReference('zzzz');
  const total = ['ports', 'portRanges', 'protocols', 'layers', 'ranges']
    .reduce((sum, key) => sum + result[key].length, 0);
  assert.equal(total, 0);
});
