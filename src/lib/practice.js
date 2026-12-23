import {
  calculateSubnet,
  formatIpv4,
  maskToPrefix,
  parseCidr,
  parseIpv4,
  prefixToMaskInt
} from './subnetting.js';
import {
  allocateVlsm,
  smallestPrefixForHosts,
  splitIntoEqualSubnets,
  usableHostsForPrefix
} from './vlsm.js';

/**
 * Deterministic PRNG (Mulberry32) so tests can generate reproducible practice questions.
 */
export function createRng(seed = Date.now()) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickInterestingOctetInfo(prefix) {
  if (prefix === 0) return { octetNum: 1, maskOctet: 0, blockSize: 256 };
  const idx = Math.min(3, Math.floor((prefix - 1) / 8));
  const mask = formatIpv4(prefixToMaskInt(prefix)).split('.').map(Number);
  const maskOctet = mask[idx];
  return {
    octetNum: idx + 1,
    maskOctet,
    blockSize: 256 - maskOctet
  };
}

function generateNonBoundaryIp(rng, prefix) {
  const baseFirst = pick(rng, [10, 172, 192]);
  let a = baseFirst;
  let b = baseFirst === 192 ? 168 : baseFirst === 172 ? randInt(rng, 16, 31) : randInt(rng, 1, 240);
  let c = randInt(rng, 1, 240);
  let d = randInt(rng, 1, 254);

  const rawIp = `${a}.${b}.${c}.${d}`;
  const sub = calculateSubnet(rawIp, prefix);

  // If it happens to land on network or broadcast for prefixes <= 30, nudge inside
  if (prefix <= 30 && (sub.isNetworkAddress || sub.isBroadcastAddress)) {
    const netInt = parseIpv4(sub.network);
    return formatIpv4((netInt + Math.max(1, Math.min(5, sub.usableHosts))) >>> 0);
  }
  return rawIp;
}

const SITE_NAMES = [
  'Lagos HQ',
  'Abuja Branch',
  'Port Harcourt Lab',
  'Kano Hub',
  'Ibadan Annex',
  'Enugu Studio',
  'Kaduna Office',
  'Benin Node',
  'Jos Relay',
  'Uyo Desk'
];

/** /8, /16 and /24 end between octets, so there is no block size to work out. */
function endsOnOctet(prefix) {
  return prefix === 8 || prefix === 16 || prefix === 24;
}

function levelAHint(mode, sub, ip, prefix, info) {
  if (prefix === 32) {
    return 'A /32 is a single address: every bit belongs to the network part.';
  }

  if (endsOnOctet(prefix)) {
    const count = prefix / 8;
    const split = `/${prefix} ends between octets: the first ${count === 1 ? 'octet is' : `${count} octets are`} the network part and the rest is the host part.`;
    if (mode === 'network') return `${split} Set every host octet to 0.`;
    if (mode === 'broadcast') return `${split} Set every host octet to 255.`;
    return `${split} Set every host octet to 0, then add 1.`;
  }

  if (mode === 'network') {
    return `Convert /${prefix} to mask ${sub.mask}. Block size in octet ${info.octetNum} is 256 − ${info.maskOctet} = ${info.blockSize}.`;
  }
  if (mode === 'broadcast') {
    return info.octetNum === 4
      ? 'Find the network address first, then add (block size − 1) in octet 4.'
      : `Find the network address first, then add (block size − 1) in octet ${info.octetNum} and set every later octet to 255.`;
  }
  return `Find the network address of ${ip}/${prefix}, then add 1 to get the first usable host.`;
}

function usableRangeStep(sub) {
  return `Usable host range is ${sub.firstHost} – ${sub.lastHost} (${sub.usableHosts.toLocaleString('en-US')} usable hosts).`;
}

function levelASteps(sub, ip, prefix, info) {
  if (prefix === 32) {
    return [
      `/32 (${sub.mask}) has 0 host bits — it identifies a single host route.`,
      `Network, broadcast, and host address are all ${sub.network}.`
    ];
  }
  if (prefix === 31) {
    return [
      `/31 (${sub.mask}) is an RFC 3021 point-to-point subnet with 2 addresses total.`,
      `Block size in octet 4 is 2, so the pair starts at an even address: ${sub.network} and ${sub.broadcast}.`,
      `Under RFC 3021 both addresses are usable endpoints (no separate broadcast address).`
    ];
  }

  const convert = `Convert /${prefix} to dotted-decimal mask: ${sub.mask} (${sub.networkBits} network bits, ${sub.hostBits} host bits).`;

  if (endsOnOctet(prefix)) {
    const count = prefix / 8;
    const kept = ip.split('.').slice(0, count).join('.');
    return [
      convert,
      `The mask ends between octets, so the ${count === 1 ? 'first octet' : `first ${count} octets`} (${kept}) stay as they are. No block size is needed.`,
      `Network address: set every host octet to 0 → ${sub.network}.`,
      `Broadcast address: set every host octet to 255 → ${sub.broadcast}.`,
      usableRangeStep(sub)
    ];
  }

  const k = info.octetNum;
  const value = Number(ip.split('.')[k - 1]);
  const start = Number(sub.network.split('.')[k - 1]);
  const end = Number(sub.broadcast.split('.')[k - 1]);
  const nextStart = start + info.blockSize;
  const zeroRest = k < 4 ? ', then set every later octet to 0' : '';
  const fillRest = k < 4 ? ', and every later octet becomes 255' : '';
  const blockEnd =
    nextStart > 255
      ? `This is the last block in octet ${k}, so it ends at 255`
      : `The next block starts at ${nextStart}, so this one ends at ${end} in octet ${k}`;

  return [
    convert,
    `The interesting octet is octet ${k} (mask value ${info.maskOctet}). Block size = 256 − ${info.maskOctet} = ${info.blockSize}.`,
    `Find the largest multiple of ${info.blockSize} ≤ ${value}: that is ${start}${zeroRest} → network address = ${sub.network}.`,
    `${blockEnd}${fillRest} → broadcast = ${sub.broadcast}.`,
    usableRangeStep(sub)
  ];
}

function generateLevelA(rng) {
  const roll = rng();
  const mode = roll < 0.4 ? 'network' : roll < 0.78 ? 'broadcast' : 'first';

  // Include occasional /31 and /32 edge cases
  const prefixPool = [
    16, 18, 19, 20, 21, 22, 23, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 30, 30, 31, 32
  ];
  const prefix = mode === 'first'
    ? pick(rng, prefixPool.filter((p) => p <= 30))
    : pick(rng, prefixPool);

  const ip = generateNonBoundaryIp(rng, prefix);
  const sub = calculateSubnet(ip, prefix);
  const info = pickInterestingOctetInfo(prefix);

  let prompt;
  let answer;
  let topic;

  if (mode === 'network') {
    topic = 'Network address';
    prompt = `What is the network address for the host ${ip}/${prefix}?`;
    answer = sub.network;
  } else if (mode === 'broadcast') {
    topic = 'Broadcast address';
    prompt = `What is the broadcast address for ${ip}/${prefix}?`;
    answer = sub.broadcast;
  } else {
    topic = 'First usable host';
    prompt = `What is the first usable host address in the subnet containing ${ip}/${prefix}?`;
    answer = sub.firstHost;
  }

  return {
    id: `a-${mode}-${ip}-${prefix}`,
    level: 'a',
    kind: 'ip',
    topic,
    prompt,
    placeholder: 'e.g. 192.168.10.128',
    answer,
    hint: levelAHint(mode, sub, ip, prefix, info),
    steps: levelASteps(sub, ip, prefix, info),
    meta: { ip, prefix, cidr: sub.cidr, subnet: sub }
  };
}

function generateLevelB(rng) {
  const mode = pick(rng, ['count-hosts', 'mask-for-hosts', 'wildcard']);

  if (mode === 'count-hosts') {
    const prefix = pick(rng, [16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]);
    const usable = usableHostsForPrefix(prefix);
    const hostBits = 32 - prefix;
    const total = 2 ** hostBits;
    const steps =
      prefix === 32
        ? [
            `A /32 has 32 − 32 = 0 host bits, representing 2⁰ = 1 single host route.`,
            `Usable host count: 1.`
          ]
        : prefix === 31
          ? [
              `A /31 has 32 − 31 = 1 host bit, giving 2¹ = 2 total addresses.`,
              `Under RFC 3021 point-to-point links, both addresses are usable (no network/broadcast loss): 2 usable hosts.`
            ]
          : [
              `Host bits = 32 − ${prefix} = ${hostBits}.`,
              `Total addresses = 2^${hostBits} = ${total.toLocaleString('en-US')}.`,
              `Subtract 2 (network address and broadcast address): ${total.toLocaleString('en-US')} − 2 = ${usable.toLocaleString('en-US')} usable hosts.`
            ];

    return {
      id: `b-hosts-${prefix}`,
      level: 'b',
      kind: 'number',
      topic: 'Usable host count',
      prompt: `How many usable host addresses are in a /${prefix} subnet (${formatIpv4(prefixToMaskInt(prefix))})?`,
      placeholder: 'e.g. 62',
      answer: String(usable),
      hint:
        prefix >= 31
          ? 'Remember the special RFC 3021 (/31) and host-route (/32) rules.'
          : `Calculate host bits (32 − ${prefix}), raise 2 to that power, then subtract 2.`,
      steps,
      meta: { prefix, usable, hostBits, total }
    };
  }

  if (mode === 'mask-for-hosts') {
    const needed = pick(rng, [
      2, 5, 10, 12, 14, 15, 25, 28, 30, 31, 48, 50, 60, 62, 65, 100, 120, 126,
      150, 200, 250, 255, 300, 480, 500, 900, 1000
    ]);
    const prefix = smallestPrefixForHosts(needed);
    const hostBits = 32 - prefix;
    const capacity = usableHostsForPrefix(prefix);
    const mask = formatIpv4(prefixToMaskInt(prefix));
    const smallerCapacity = prefix < 30 ? usableHostsForPrefix(prefix + 1) : 0;

    return {
      id: `b-mask-${needed}`,
      level: 'b',
      kind: 'prefix-or-mask',
      topic: 'Mask sizing',
      prompt: `An office LAN needs at least ${needed} usable IPv4 hosts. What is the smallest subnet mask (accepts /prefix or dotted-decimal)?`,
      placeholder: 'e.g. /26 or 255.255.255.192',
      answer: `/${prefix}`,
      hint: `Find the smallest power of 2 such that 2^h − 2 ≥ ${needed}. Then prefix = 32 − h.`,
      steps: [
        `Check powers of 2 for host bits (h) using 2^h − 2 ≥ ${needed}:`,
        hostBits > 2
          ? `h = ${hostBits - 1} only gives ${smallerCapacity.toLocaleString('en-US')} usable hosts (too small).`
          : `h = 2 is the smallest standard subnet with both network and broadcast addresses.`,
        `h = ${hostBits} gives 2^${hostBits} − 2 = ${capacity.toLocaleString('en-US')} usable hosts (fits ${needed} with ${capacity - needed} spare).`,
        `Prefix length = 32 − ${hostBits} = /${prefix}, which equals subnet mask ${mask}.`
      ],
      meta: { needed, prefix, mask, capacity }
    };
  }

  // wildcard mode
  const prefix = pick(rng, [18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  const mask = formatIpv4(prefixToMaskInt(prefix));
  const wildcard = calculateSubnet('0.0.0.0', prefix).wildcard;
  const maskOctets = mask.split('.').map(Number);
  const wildOctets = wildcard.split('.').map(Number);

  return {
    id: `b-wildcard-${prefix}`,
    level: 'b',
    kind: 'ip',
    topic: 'Wildcard mask',
    prompt: `What is the wildcard mask corresponding to /${prefix} (${mask})?`,
    placeholder: 'e.g. 0.0.0.63',
    answer: wildcard,
    hint: `Subtract each octet of ${mask} from 255.`,
    steps: [
      `A wildcard mask is the bitwise inverse of the subnet mask: 255.255.255.255 − subnet mask.`,
      ...maskOctets.map((m, i) => `Octet ${i + 1}: 255 − ${m} = ${wildOctets[i]}`),
      `Result: ${wildcard} (matches all ${32 - prefix} host bits).`
    ],
    meta: { prefix, mask, wildcard }
  };
}

function generateLevelC(rng) {
  const mode = rng() < 0.5 ? 'equal-subnets' : 'vlsm';

  if (mode === 'equal-subnets') {
    const scenario = pick(rng, [
      { base: '192.168.40.0/24', target: 4 },
      { base: '192.168.80.0/24', target: 6 },
      { base: '192.168.120.0/24', target: 8 },
      { base: '192.168.20.0/24', target: 12 },
      { base: '172.16.0.0/22', target: 4 },
      { base: '172.16.16.0/22', target: 10 },
      { base: '10.20.0.0/20', target: 8 },
      { base: '10.50.10.0/23', target: 6 },
      { base: '192.168.100.0/25', target: 4 }
    ]);

    const result = splitIntoEqualSubnets(scenario.base, scenario.target);
    const steps = [
      `Base block: ${result.base.cidr} (${result.base.totalAddresses.toLocaleString('en-US')} total addresses).`,
      `Need at least ${scenario.target} equal subnets. Smallest 2^b ≥ ${scenario.target} is 2^${result.borrowedBits} = ${result.actualSubnetCount} subnets (borrow ${result.borrowedBits} bits).`,
      `New prefix = /${result.base.prefix} + ${result.borrowedBits} = /${result.newPrefix} (mask ${result.newMask}).`,
      `Each subnet has ${result.blockSize.toLocaleString('en-US')} total addresses (${result.usablePerSubnet.toLocaleString('en-US')} usable hosts).`,
      `First subnet: ${result.firstSubnet.cidr} (hosts ${result.firstSubnet.firstHost} – ${result.firstSubnet.lastHost}).`,
      `Last subnet: ${result.lastSubnet.cidr} (hosts ${result.lastSubnet.firstHost} – ${result.lastSubnet.lastHost}).`
    ];

    return {
      id: `c-equal-${scenario.base}-${scenario.target}`,
      level: 'c',
      kind: 'prefix-or-mask',
      topic: 'Equal subnet split',
      prompt: `Split ${scenario.base} into at least ${scenario.target} equal subnets. What is the new CIDR prefix (or subnet mask)?`,
      placeholder: 'e.g. /26 or 255.255.255.192',
      answer: `/${result.newPrefix}`,
      hint: `Find the smallest borrowed bit count b where 2^b ≥ ${scenario.target}, then add b to /${result.base.prefix}.`,
      steps,
      meta: { equalResult: result }
    };
  }

  // VLSM scenario — pick 3 or 4 original Nigerian site names & clean host sizes that fit inside /24 or /23
  const baseBlock = pick(rng, ['192.168.50.0/24', '192.168.75.0/24', '172.16.40.0/23', '10.30.12.0/24']);
  const is23 = baseBlock.endsWith('/23');

  const shuffledSites = [...SITE_NAMES].sort(() => rng() - 0.5);
  const hostSets = is23
    ? [
        [200, 100, 50, 12],
        [220, 110, 28, 2],
        [180, 60, 25, 10]
      ]
    : [
        [60, 28, 12, 2],
        [100, 50, 25, 6],
        [55, 24, 14, 2],
        [110, 29, 10]
      ];
  const chosenHosts = pick(rng, hostSets);
  // Intentionally shuffle prompt order so learner practices sorting largest-first
  const requirements = chosenHosts
    .map((hosts, idx) => ({ name: shuffledSites[idx], hosts }))
    .sort(() => rng() - 0.5);

  const vlsm = allocateVlsm(baseBlock, requirements);
  const steps = [
    `Step 1 — Sort requirements largest-first: ${vlsm.allocations.map((a) => `${a.name} (${a.requestedHosts})`).join(' → ')}.`,
    ...vlsm.allocations.map(
      (a, idx) =>
        `Step ${idx + 2} — ${a.name} (${a.requestedHosts} hosts): needs /${a.subnet.prefix} (${a.allocatedUsable} usable, ${a.wastedUsable} spare) → ${a.subnet.cidr} (range ${a.subnet.firstHost}–${a.subnet.lastHost}, bcast ${a.subnet.broadcast}).`
    ),
    `Remaining unallocated space in ${baseBlock}: ${vlsm.remainingAddresses.toLocaleString('en-US')} addresses (${vlsm.utilizationPct}% utilized).`
  ];

  return {
    id: `c-vlsm-${baseBlock}-${chosenHosts.join('-')}`,
    level: 'c',
    kind: 'vlsm',
    topic: 'VLSM allocation',
    prompt: `Allocate ${baseBlock} using VLSM (largest-first, standard rule: 2^h − 2 ≥ hosts, no /31). Enter the assigned CIDR block for each site.`,
    baseBlock,
    requirements,
    vlsm,
    hint: `Always sort from largest host requirement to smallest first, starting at ${vlsm.base.network}.`,
    steps,
    meta: { vlsm }
  };
}

export function generateQuestion(level = 'a', rng = Math.random) {
  if (level === 'b') return generateLevelB(rng);
  if (level === 'c') return generateLevelC(rng);
  return generateLevelA(rng);
}

/**
 * Checks user answer(s) strictly and returns structured feedback.
 */
export function checkAnswer(question, userInput) {
  if (question.kind === 'ip') {
    const expected = parseIpv4(question.answer);
    const actual = parseIpv4(String(userInput ?? ''));
    return {
      correct: actual !== null && actual === expected,
      normalizedUser: actual !== null ? formatIpv4(actual) : String(userInput ?? '').trim(),
      expectedDisplay: question.answer,
      invalidFormat: actual === null
    };
  }

  if (question.kind === 'number') {
    const cleaned = String(userInput ?? '').replace(/,/g, '').trim();
    const isNum = /^\d+$/.test(cleaned);
    return {
      correct: isNum && cleaned === question.answer,
      normalizedUser: cleaned,
      expectedDisplay: Number(question.answer).toLocaleString('en-US'),
      invalidFormat: !isNum
    };
  }

  if (question.kind === 'prefix-or-mask') {
    const raw = String(userInput ?? '').trim();
    const expectedPrefix = Number(question.answer.replace('/', ''));
    let userPrefix = null;

    if (/^\/?\d{1,2}$/.test(raw)) {
      const n = Number(raw.replace('/', ''));
      if (n >= 0 && n <= 32) userPrefix = n;
    } else {
      userPrefix = maskToPrefix(raw);
    }

    return {
      correct: userPrefix !== null && userPrefix === expectedPrefix,
      normalizedUser: userPrefix !== null ? `/${userPrefix}` : raw,
      expectedDisplay: `/${expectedPrefix} (${formatIpv4(prefixToMaskInt(expectedPrefix))})`,
      invalidFormat: userPrefix === null
    };
  }

  if (question.kind === 'vlsm') {
    const answersMap = userInput && typeof userInput === 'object' ? userInput : {};
    const details = question.vlsm.allocations.map((alloc) => {
      const raw = String(answersMap[alloc.name] ?? '').trim();
      const parsed = parseCidr(raw);
      const normalized = parsed
        ? `${calculateSubnet(parsed.ip, parsed.prefix).cidr}`
        : raw;
      const expected = alloc.subnet.cidr;
      return {
        name: alloc.name,
        requestedHosts: alloc.requestedHosts,
        expected,
        user: raw,
        validFormat: parsed !== null,
        correct: parsed !== null && normalized === expected
      };
    });

    const allCorrect = details.every((d) => d.correct);
    return {
      correct: allCorrect,
      details,
      expectedDisplay: details.map((d) => `${d.name}: ${d.expected}`).join(', '),
      invalidFormat: details.some((d) => !d.validFormat)
    };
  }

  return { correct: false, expectedDisplay: '', invalidFormat: true };
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 32);
}

/** The same level and seed always give the same question, so only those are saved. */
export function questionFromSeed(level, seed) {
  return { ...generateQuestion(level, createRng(seed)), seed };
}

/** False when the learner has typed nothing, which should not count as a miss. */
export function hasAnswer(question, input) {
  const values = question.kind === 'vlsm' ? Object.values(input ?? {}) : [input];
  return values.some((value) => String(value ?? '').trim() !== '');
}
