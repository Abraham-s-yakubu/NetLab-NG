import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOPS,
  LINKS,
  PARTS,
  PHONE_IP,
  ROUTER_INSIDE_IP,
  ROUTER_OUTSIDE_IP,
  WEBSITE_IP,
  hopRoute
} from '../src/lib/homeNetwork.js';
import { calculateSubnet, classifyIpv4, parseIpv4 } from '../src/lib/subnetting.js';

const isPrivate = (ip) => classifyIpv4(parseIpv4(ip)).scope.startsWith('Private');

test('the trip goes out to the website and back, one link at a time', () => {
  assert.equal(LINKS.length, PARTS.length - 1);
  assert.equal(HOPS[0].from, 'phone');
  assert.equal(HOPS.at(-1).to, 'phone');
  HOPS.slice(1).forEach((hop, i) => assert.equal(hop.from, HOPS[i].to));
  assert.deepEqual(HOPS.map((hop) => hopRoute(hop).link), [0, 1, 2, 2, 1, 0]);
  assert.deepEqual(HOPS.map((hop) => hopRoute(hop).outbound), [true, true, true, false, false, false]);
});

test('private addresses stay at home', () => {
  for (const ip of [PHONE_IP, ROUTER_INSIDE_IP]) assert.ok(isPrivate(ip), ip);
  for (const ip of [ROUTER_OUTSIDE_IP, WEBSITE_IP]) assert.ok(!isPrivate(ip), ip);
  assert.equal(
    calculateSubnet(PHONE_IP, 24).network,
    calculateSubnet(ROUTER_INSIDE_IP, 24).network
  );
  for (const hop of HOPS) {
    if (hopRoute(hop).link === 0) continue; // the home network
    assert.ok(!isPrivate(hop.source) && !isPrivate(hop.destination), hop.title);
  }
});

test('the reply swaps the addresses of the request', () => {
  const requests = HOPS.filter((hop) => hopRoute(hop).outbound);
  const replies = HOPS.filter((hop) => !hopRoute(hop).outbound).reverse();
  requests.forEach((request, i) => {
    assert.equal(replies[i].source, request.destination);
    assert.equal(replies[i].destination, request.source);
  });
});
