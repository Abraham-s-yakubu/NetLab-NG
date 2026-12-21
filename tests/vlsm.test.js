import test from 'node:test';
import assert from 'node:assert/strict';
import {
  usableHostsForPrefix,
  smallestPrefixForHosts,
  splitIntoEqualSubnets,
  allocateVlsm
} from '../src/lib/vlsm.js';

function ipToBigInt(ip) {
  return ip.split('.').reduce((acc, o) => (acc << 8n) | BigInt(o), 0n);
}

test('usableHostsForPrefix handles /0 through /32 including /31 and /32', () => {
  assert.equal(usableHostsForPrefix(0), 4294967294);
  assert.equal(usableHostsForPrefix(24), 254);
  assert.equal(usableHostsForPrefix(25), 126);
  assert.equal(usableHostsForPrefix(26), 62);
  assert.equal(usableHostsForPrefix(30), 2);
  assert.equal(usableHostsForPrefix(31), 2);
  assert.equal(usableHostsForPrefix(32), 1);

  assert.equal(usableHostsForPrefix(-1), null);
  assert.equal(usableHostsForPrefix(33), null);
  assert.equal(usableHostsForPrefix(24.5), null);
});

test('smallestPrefixForHosts handles boundary cases and RFC 3021 flag', () => {
  assert.equal(smallestPrefixForHosts(1), 30);
  assert.equal(smallestPrefixForHosts(2), 30);
  assert.equal(smallestPrefixForHosts(3), 29);
  assert.equal(smallestPrefixForHosts(6), 29);
  assert.equal(smallestPrefixForHosts(7), 28);
  assert.equal(smallestPrefixForHosts(62), 26);
  assert.equal(smallestPrefixForHosts(63), 25);
  assert.equal(smallestPrefixForHosts(254), 24);
  assert.equal(smallestPrefixForHosts(255), 23);
  assert.equal(smallestPrefixForHosts(4294967294), 0);

  // With RFC 3021 point-to-point allowed
  assert.equal(smallestPrefixForHosts(1, { allowPointToPoint: true }), 32);
  assert.equal(smallestPrefixForHosts(2, { allowPointToPoint: true }), 31);
  assert.equal(smallestPrefixForHosts(3, { allowPointToPoint: true }), 29);

  // Invalid inputs
  assert.equal(smallestPrefixForHosts(0), null);
  assert.equal(smallestPrefixForHosts(-5), null);
  assert.equal(smallestPrefixForHosts(10.5), null);
  assert.equal(smallestPrefixForHosts(4294967295), null);
});

test('splitIntoEqualSubnets splits /24 into 4 and 6 equal non-overlapping subnets', () => {
  const s4 = splitIntoEqualSubnets('192.168.40.17/24', 4);
  assert.equal(s4.ok, true);
  assert.equal(s4.base.cidr, '192.168.40.0/24');
  assert.equal(s4.borrowedBits, 2);
  assert.equal(s4.newPrefix, 26);
  assert.equal(s4.newMask, '255.255.255.192');
  assert.equal(s4.actualSubnetCount, 4);
  assert.equal(s4.usablePerSubnet, 62);
  assert.deepEqual(
    s4.subnets.map((s) => s.cidr),
    [
      '192.168.40.0/26',
      '192.168.40.64/26',
      '192.168.40.128/26',
      '192.168.40.192/26'
    ]
  );

  // 6 requested -> borrows 3 bits -> 8 actual /27 subnets
  const s6 = splitIntoEqualSubnets('192.168.80.0/24', 6);
  assert.equal(s6.ok, true);
  assert.equal(s6.borrowedBits, 3);
  assert.equal(s6.actualSubnetCount, 8);
  assert.equal(s6.newPrefix, 27);
  assert.equal(s6.firstSubnet.cidr, '192.168.80.0/27');
  assert.equal(s6.lastSubnet.cidr, '192.168.80.224/27');

  // Verify contiguous non-overlapping coverage across the entire /24
  for (let i = 1; i < s6.subnets.length; i++) {
    const prevEnd = ipToBigInt(s6.subnets[i - 1].broadcast);
    const currStart = ipToBigInt(s6.subnets[i].network);
    assert.equal(currStart, prevEnd + 1n);
  }
});

test('splitIntoEqualSubnets rejects invalid blocks and /32 overflow', () => {
  assert.equal(splitIntoEqualSubnets('not-a-cidr', 4).ok, false);
  assert.equal(splitIntoEqualSubnets('192.168.1.0/24', 0).ok, false);
  assert.equal(splitIntoEqualSubnets('192.168.1.0/30', 8).ok, false);
  assert.equal(splitIntoEqualSubnets('192.168.1.0/32', 2).ok, false);

  const s1 = splitIntoEqualSubnets('10.0.0.0/24', 1);
  assert.equal(s1.ok, true);
  assert.equal(s1.borrowedBits, 0);
  assert.equal(s1.newPrefix, 24);
  assert.equal(s1.actualSubnetCount, 1);
});

test('allocateVlsm sorts largest-first and matches known worked example', () => {
  const res = allocateVlsm('192.168.50.0/24', [
    { name: 'WAN Link', hosts: 2 },
    { name: 'Abuja Branch', hosts: 28 },
    { name: 'Lagos HQ', hosts: 60 },
    { name: 'Kano Hub', hosts: 12 }
  ]);

  assert.equal(res.ok, true);
  assert.deepEqual(
    res.allocations.map((a) => ({ name: a.name, cidr: a.subnet.cidr })),
    [
      { name: 'Lagos HQ', cidr: '192.168.50.0/26' },
      { name: 'Abuja Branch', cidr: '192.168.50.64/27' },
      { name: 'Kano Hub', cidr: '192.168.50.96/28' },
      { name: 'WAN Link', cidr: '192.168.50.112/30' }
    ]
  );

  // Total used: 64 + 32 + 16 + 4 = 116; remaining: 140
  assert.equal(res.totalAllocatedAddresses, 116);
  assert.equal(res.remainingAddresses, 140);

  // Cross-check zero overlap and every allocation fits inside base block
  const baseStart = ipToBigInt(res.base.network);
  const baseEnd = ipToBigInt(res.base.broadcast);
  let prevEnd = baseStart - 1n;
  for (const a of res.allocations) {
    const start = ipToBigInt(a.subnet.network);
    const end = ipToBigInt(a.subnet.broadcast);
    assert.ok(start > prevEnd, `Overlap detected at ${a.name}`);
    assert.ok(end <= baseEnd, `Exceeded base block at ${a.name}`);
    assert.ok(a.allocatedUsable >= a.requestedHosts);
    prevEnd = end;
  }
});

test('allocateVlsm supports RFC 3021 /31 option and rejects overflow', () => {
  const res31 = allocateVlsm(
    '192.168.50.0/29',
    [
      { name: 'P2P-1', hosts: 2 },
      { name: 'P2P-2', hosts: 2 }
    ],
    { allowPointToPoint: true }
  );
  assert.equal(res31.ok, true);
  assert.equal(res31.allocations[0].subnet.cidr, '192.168.50.0/31');
  assert.equal(res31.allocations[1].subnet.cidr, '192.168.50.2/31');

  // Exceeds /24 capacity
  const overflow = allocateVlsm('192.168.50.0/24', [
    { name: 'A', hosts: 120 },
    { name: 'B', hosts: 120 },
    { name: 'C', hosts: 20 }
  ]);
  assert.equal(overflow.ok, false);

  // Single requirement larger than base block
  const tooBig = allocateVlsm('192.168.50.0/25', [{ name: 'Huge', hosts: 200 }]);
  assert.equal(tooBig.ok, false);
});
