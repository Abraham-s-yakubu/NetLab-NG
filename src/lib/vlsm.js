import { calculateSubnet, formatIpv4, parseCidr } from './subnetting.js';

/**
 * Pure IPv4 host-sizing, equal subnetting, and VLSM allocation functions.
 * Uses BigInt for boundary checks so /0 and large blocks never overflow 32-bit signed math.
 */

export function usableHostsForPrefix(prefix) {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return null;
  }
  if (prefix === 32) return 1;
  if (prefix === 31) return 2;
  return 2 ** (32 - prefix) - 2;
}

/**
 * Returns the longest (most specific) CIDR prefix that fits at least `hostCount` usable hosts.
 * By default uses standard CCNA/Network+ rule: 2^h - 2 >= hostCount (so 2 hosts -> /30).
 * When `allowPointToPoint` is true, RFC 3021 /31 (2 hosts) and /32 (1 host) are allowed.
 */
export function smallestPrefixForHosts(hostCount, { allowPointToPoint = false } = {}) {
  if (!Number.isInteger(hostCount) || hostCount < 1) return null;
  const maxHosts = 2 ** 32 - 2;
  if (hostCount > maxHosts) return null;

  if (allowPointToPoint) {
    if (hostCount === 1) return 32;
    if (hostCount === 2) return 31;
  }

  for (let hostBits = 2; hostBits <= 32; hostBits++) {
    const usable = 2 ** hostBits - 2;
    if (usable >= hostCount) {
      return 32 - hostBits;
    }
  }
  return null;
}

/**
 * Splits an IPv4 CIDR block into at least `targetCount` equal-sized subnets.
 */
export function splitIntoEqualSubnets(cidrStr, targetCount, { maxPreview = 64 } = {}) {
  const parsed = parseCidr(cidrStr);
  if (!parsed) {
    return { ok: false, error: 'Invalid base CIDR block.' };
  }
  if (!Number.isInteger(targetCount) || targetCount < 1) {
    return { ok: false, error: 'Target subnet count must be a positive integer.' };
  }

  const base = calculateSubnet(parsed.ip, parsed.prefix);
  const borrowedBits = targetCount === 1 ? 0 : Math.ceil(Math.log2(targetCount));
  const newPrefix = base.prefix + borrowedBits;

  if (newPrefix > 32) {
    return {
      ok: false,
      error: `Cannot split /${base.prefix} into ${targetCount} subnets (needs ${borrowedBits} borrowed bits, exceeding /32).`
    };
  }

  const actualSubnetCount = 2 ** borrowedBits;
  const blockSize = 2 ** (32 - newPrefix);
  const baseNetBig = BigInt(
    base.network.split('.').reduce((acc, oct) => (acc << 8n) | BigInt(oct), 0n)
  );
  const previewCount = Math.min(actualSubnetCount, maxPreview);

  const subnets = [];
  for (let i = 0; i < previewCount; i++) {
    const startBig = baseNetBig + BigInt(i) * BigInt(blockSize);
    const startIp = formatIpv4(Number(startBig));
    subnets.push(calculateSubnet(startIp, newPrefix));
  }

  const lastStartBig = baseNetBig + BigInt(actualSubnetCount - 1) * BigInt(blockSize);
  const lastSubnet = calculateSubnet(formatIpv4(Number(lastStartBig)), newPrefix);

  return {
    ok: true,
    base,
    targetCount,
    borrowedBits,
    newPrefix,
    newMask: subnets[0].mask,
    actualSubnetCount,
    blockSize,
    usablePerSubnet: subnets[0].usableHosts,
    truncated: actualSubnetCount > maxPreview,
    subnets,
    firstSubnet: subnets[0],
    lastSubnet
  };
}

/**
 * Allocates Variable Length Subnet Masking (VLSM) subnets from a base CIDR block.
 * Sorts requirements from largest host count to smallest (ties broken by input order).
 */
export function allocateVlsm(cidrStr, requirements, { allowPointToPoint = false } = {}) {
  const parsed = parseCidr(cidrStr);
  if (!parsed) {
    return { ok: false, error: 'Invalid base CIDR block.' };
  }
  if (!Array.isArray(requirements) || requirements.length === 0) {
    return { ok: false, error: 'Provide at least one subnet requirement.' };
  }

  const base = calculateSubnet(parsed.ip, parsed.prefix);

  const normalized = [];
  for (let i = 0; i < requirements.length; i++) {
    const req = requirements[i];
    const name = String(req?.name ?? `Subnet ${i + 1}`).trim() || `Subnet ${i + 1}`;
    const hosts = Number(req?.hosts);
    if (!Number.isInteger(hosts) || hosts < 1) {
      return { ok: false, error: `Invalid host requirement for "${name}".` };
    }
    normalized.push({ name, hosts, originalIndex: i });
  }

  // Sort largest-first for optimal non-overlapping VLSM packing
  normalized.sort((a, b) => b.hosts - a.hosts || a.originalIndex - b.originalIndex);

  const baseNetBig = BigInt(
    base.network.split('.').reduce((acc, oct) => (acc << 8n) | BigInt(oct), 0n)
  );
  const baseEndBig = baseNetBig + BigInt(base.totalAddresses);

  let cursor = baseNetBig;
  let totalAllocatedAddresses = 0n;
  const allocations = [];

  for (const req of normalized) {
    const prefix = smallestPrefixForHosts(req.hosts, { allowPointToPoint });
    if (prefix === null) {
      return { ok: false, error: `Cannot size a subnet for ${req.hosts} hosts.` };
    }
    if (prefix < base.prefix) {
      return {
        ok: false,
        error: `"${req.name}" (${req.hosts} hosts) needs /${prefix}, which is larger than base block ${base.cidr}.`
      };
    }

    const blockSizeBig = BigInt(2 ** (32 - prefix));
    // Align cursor to block boundary (guaranteed when sorted largest-first, guarded explicitly)
    const remainder = (cursor - baseNetBig) % blockSizeBig;
    if (remainder !== 0n) {
      cursor += blockSizeBig - remainder;
    }

    if (cursor + blockSizeBig > baseEndBig) {
      return {
        ok: false,
        error: `Base block ${base.cidr} does not have enough address space for "${req.name}" (${req.hosts} hosts).`
      };
    }

    const networkIp = formatIpv4(Number(cursor));
    const sub = calculateSubnet(networkIp, prefix);
    allocations.push({
      name: req.name,
      requestedHosts: req.hosts,
      allocatedUsable: sub.usableHosts,
      wastedUsable: sub.usableHosts - req.hosts,
      totalAddresses: sub.totalAddresses,
      subnet: sub
    });

    cursor += blockSizeBig;
    totalAllocatedAddresses += blockSizeBig;
  }

  const baseTotalBig = BigInt(base.totalAddresses);
  const remainingAddresses = Number(baseTotalBig - totalAllocatedAddresses);
  const utilizationPct = Number((totalAllocatedAddresses * 1000n) / baseTotalBig) / 10;

  return {
    ok: true,
    base,
    allocations,
    totalAllocatedAddresses: Number(totalAllocatedAddresses),
    remainingAddresses,
    utilizationPct
  };
}
