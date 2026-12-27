import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseIpv4,
  formatIpv4,
  prefixToMaskInt,
  maskToPrefix,
  octetToBinary,
  binaryToOctet,
  ipv4ToBinary,
  binaryToIpv4,
  parseCidr,
  parsePrefix,
  calculateSubnet
} from '../src/lib/subnetting.js';

/**
 * Independent naive reference implementation using BigInt and bit-strings
 * to cross-check calculateSubnet without sharing any bitwise shift logic.
 */
function referenceSubnet(ipStr, prefix) {
  const octets = ipStr.split('.').map(Number);
  const ipBits = octets.map((o) => o.toString(2).padStart(8, '0')).join('');
  const netBits = ipBits.slice(0, prefix).padEnd(32, '0');
  const bcastBits = ipBits.slice(0, prefix).padEnd(32, '1');
  const maskBits = '1'.repeat(prefix).padEnd(32, '0');
  const wildBits = '0'.repeat(prefix).padEnd(32, '1');

  const bitsToIp = (b) =>
    [0, 8, 16, 24].map((i) => Number.parseInt(b.slice(i, i + 8), 2)).join('.');

  const netVal = BigInt('0b' + netBits);
  const bcastVal = BigInt('0b' + bcastBits);
  const total = 2 ** (32 - prefix);

  let firstHost;
  let lastHost;
  let usableHosts;
  if (prefix === 32) {
    firstHost = bitsToIp(netBits);
    lastHost = bitsToIp(netBits);
    usableHosts = 1;
  } else if (prefix === 31) {
    firstHost = bitsToIp(netBits);
    lastHost = bitsToIp(bcastBits);
    usableHosts = 2;
  } else {
    const firstBits = (netVal + 1n).toString(2).padStart(32, '0');
    const lastBits = (bcastVal - 1n).toString(2).padStart(32, '0');
    firstHost = bitsToIp(firstBits);
    lastHost = bitsToIp(lastBits);
    usableHosts = total - 2;
  }

  return {
    network: bitsToIp(netBits),
    broadcast: bitsToIp(bcastBits),
    mask: bitsToIp(maskBits),
    wildcard: bitsToIp(wildBits),
    firstHost,
    lastHost,
    totalAddresses: total,
    usableHosts
  };
}

test('parseIpv4 validates strict dotted-decimal IPv4 addresses', () => {
  assert.equal(parseIpv4('0.0.0.0'), 0);
  assert.equal(parseIpv4('255.255.255.255'), 0xffffffff);
  assert.equal(parseIpv4('192.168.1.1'), 0xc0a80101);
  assert.equal(parseIpv4(' 10.0.0.1 '), 0x0a000001);

  assert.equal(parseIpv4('256.0.0.1'), null);
  assert.equal(parseIpv4('192.168.1'), null);
  assert.equal(parseIpv4('192.168.1.1.1'), null);
  assert.equal(parseIpv4('192.168.01.1'), null);
  assert.equal(parseIpv4('-1.0.0.0'), null);
  assert.equal(parseIpv4('abc.def.ghi.jkl'), null);
  assert.equal(parseIpv4(''), null);
});

test('formatIpv4 round-trips unsigned 32-bit integers', () => {
  assert.equal(formatIpv4(0), '0.0.0.0');
  assert.equal(formatIpv4(0xffffffff), '255.255.255.255');
  assert.equal(formatIpv4(0xc0a80101), '192.168.1.1');
});

test('maskToPrefix validates contiguous subnet masks and rejects non-contiguous masks', () => {
  assert.equal(maskToPrefix('0.0.0.0'), 0);
  assert.equal(maskToPrefix('255.0.0.0'), 8);
  assert.equal(maskToPrefix('255.255.240.0'), 20);
  assert.equal(maskToPrefix('255.255.255.0'), 24);
  assert.equal(maskToPrefix('255.255.255.252'), 30);
  assert.equal(maskToPrefix('255.255.255.254'), 31);
  assert.equal(maskToPrefix('255.255.255.255'), 32);

  assert.equal(maskToPrefix('255.0.255.0'), null);
  assert.equal(maskToPrefix('255.255.255.1'), null);
  assert.equal(maskToPrefix('192.168.1.0'), null);
});

test('binary/decimal converters handle octets and full IPv4 addresses', () => {
  assert.equal(octetToBinary(0), '00000000');
  assert.equal(octetToBinary(192), '11000000');
  assert.equal(octetToBinary(255), '11111111');
  assert.throws(() => octetToBinary(256), RangeError);

  assert.equal(binaryToOctet('11000000'), 192);
  assert.equal(binaryToOctet('1010'), 10);
  assert.equal(binaryToOctet('1020'), null);

  assert.equal(ipv4ToBinary('192.168.1.10'), '11000000.10101000.00000001.00001010');
  assert.equal(binaryToIpv4('11000000.10101000.00000001.00001010'), '192.168.1.10');
  assert.equal(binaryToIpv4('11000000101010000000000100001010'), '192.168.1.10');
  assert.equal(binaryToIpv4('1100'), null);
});

test('parseCidr parses valid CIDR strings and rejects invalid ones', () => {
  assert.deepEqual(parseCidr('10.20.30.40/16'), {
    ipInt: 0x0a141e28,
    ip: '10.20.30.40',
    prefix: 16
  });
  assert.equal(parseCidr('10.20.30.40/33'), null);
  assert.equal(parseCidr('10.20.30.40'), null);
  assert.equal(parseCidr('999.0.0.1/24'), null);
});

test('parsePrefix accepts 0 to 32 and nothing else', () => {
  assert.equal(parsePrefix('0'), 0);
  assert.equal(parsePrefix('24'), 24);
  assert.equal(parsePrefix('32'), 32);
  for (const text of ['', '33', '99', '-1', '2.5', '024']) assert.equal(parsePrefix(text), null, text);
});

test('calculateSubnet matches known worked examples including non-boundary hosts', () => {
  // Classic non-boundary /25
  const s25 = calculateSubnet('192.168.10.130', 25);
  assert.equal(s25.network, '192.168.10.128');
  assert.equal(s25.broadcast, '192.168.10.255');
  assert.equal(s25.firstHost, '192.168.10.129');
  assert.equal(s25.lastHost, '192.168.10.254');
  assert.equal(s25.mask, '255.255.255.128');
  assert.equal(s25.wildcard, '0.0.0.127');
  assert.equal(s25.usableHosts, 126);
  assert.equal(s25.isNetworkAddress, false);

  // Non-boundary /20
  const s20 = calculateSubnet('172.16.45.200', 20);
  assert.equal(s20.network, '172.16.32.0');
  assert.equal(s20.broadcast, '172.16.47.255');
  assert.equal(s20.firstHost, '172.16.32.1');
  assert.equal(s20.lastHost, '172.16.47.254');
  assert.equal(s20.mask, '255.255.240.0');
  assert.equal(s20.wildcard, '0.0.15.255');
  assert.equal(s20.usableHosts, 4094);
  assert.equal(s20.scope, 'Private (RFC 1918)');

  // Non-boundary /27
  const s27 = calculateSubnet('10.12.34.56', 27);
  assert.equal(s27.network, '10.12.34.32');
  assert.equal(s27.broadcast, '10.12.34.63');
  assert.equal(s27.firstHost, '10.12.34.33');
  assert.equal(s27.lastHost, '10.12.34.62');
  assert.equal(s27.usableHosts, 30);
});

test('calculateSubnet handles edge cases /0, /31, and /32', () => {
  // /0 default route
  const s0 = calculateSubnet('192.168.1.5', 0);
  assert.equal(s0.network, '0.0.0.0');
  assert.equal(s0.broadcast, '255.255.255.255');
  assert.equal(s0.firstHost, '0.0.0.1');
  assert.equal(s0.lastHost, '255.255.255.254');
  assert.equal(s0.mask, '0.0.0.0');
  assert.equal(s0.wildcard, '255.255.255.255');
  assert.equal(s0.totalAddresses, 4294967296);
  assert.equal(s0.usableHosts, 4294967294);

  // /31 RFC 3021 point-to-point
  const s31 = calculateSubnet('198.51.100.13', 31);
  assert.equal(s31.network, '198.51.100.12');
  assert.equal(s31.broadcast, '198.51.100.13');
  assert.equal(s31.firstHost, '198.51.100.12');
  assert.equal(s31.lastHost, '198.51.100.13');
  assert.equal(s31.totalAddresses, 2);
  assert.equal(s31.usableHosts, 2);
  assert.equal(s31.mask, '255.255.255.254');
  assert.equal(s31.wildcard, '0.0.0.1');

  // /32 host route
  const s32 = calculateSubnet('203.0.113.42', 32);
  assert.equal(s32.network, '203.0.113.42');
  assert.equal(s32.broadcast, '203.0.113.42');
  assert.equal(s32.firstHost, '203.0.113.42');
  assert.equal(s32.lastHost, '203.0.113.42');
  assert.equal(s32.totalAddresses, 1);
  assert.equal(s32.usableHosts, 1);
  assert.equal(s32.mask, '255.255.255.255');
  assert.equal(s32.wildcard, '0.0.0.0');
});

test('calculateSubnet cross-checks all prefixes /0../32 against independent reference implementation', () => {
  const testIp = '172.29.183.77';
  for (let prefix = 0; prefix <= 32; prefix++) {
    const actual = calculateSubnet(testIp, prefix);
    const expected = referenceSubnet(testIp, prefix);
    assert.equal(actual.network, expected.network, `network mismatch at /${prefix}`);
    assert.equal(actual.broadcast, expected.broadcast, `broadcast mismatch at /${prefix}`);
    assert.equal(actual.mask, expected.mask, `mask mismatch at /${prefix}`);
    assert.equal(actual.wildcard, expected.wildcard, `wildcard mismatch at /${prefix}`);
    assert.equal(actual.firstHost, expected.firstHost, `firstHost mismatch at /${prefix}`);
    assert.equal(actual.lastHost, expected.lastHost, `lastHost mismatch at /${prefix}`);
    assert.equal(actual.totalAddresses, expected.totalAddresses, `totalAddresses mismatch at /${prefix}`);
    assert.equal(actual.usableHosts, expected.usableHosts, `usableHosts mismatch at /${prefix}`);
    assert.equal(actual.bits.length, 32);
    assert.equal(actual.bits.filter((b) => b.isNetwork).length, prefix);
  }
});

test('prefixToMaskInt throws on out-of-range prefix', () => {
  assert.throws(() => prefixToMaskInt(-1), RangeError);
  assert.throws(() => prefixToMaskInt(33), RangeError);
  assert.throws(() => prefixToMaskInt(24.5), RangeError);
});
