/**
 * Pure IPv4 subnetting, CIDR, and binary/decimal conversion utilities.
 * All arithmetic uses unsigned 32-bit integers (>>> 0) to avoid signed overflow.
 */

export function parseIpv4(input) {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) return null;

  let result = 0;
  for (let i = 0; i < 4; i++) {
    const part = parts[i];
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const num = Number(part);
    if (num < 0 || num > 255) return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result >>> 0;
}

export function formatIpv4(intVal) {
  const n = intVal >>> 0;
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff
  ].join('.');
}

export function prefixToMaskInt(prefix) {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new RangeError(`Invalid CIDR prefix: ${prefix}`);
  }
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function maskToPrefix(maskStr) {
  const maskInt = parseIpv4(maskStr);
  if (maskInt === null) return null;
  if (maskInt === 0) return 0;

  // A valid subnet mask has contiguous 1s followed by contiguous 0s.
  // Inverting it gives 0s followed by 1s; adding 1 gives a power of 2 (or 0 on 32-bit overflow).
  const inverted = (~maskInt) >>> 0;
  if (((inverted + 1) & inverted) !== 0) {
    return null;
  }

  let count = 0;
  let temp = maskInt;
  while ((temp & 0x80000000) !== 0) {
    count++;
    temp = (temp << 1) >>> 0;
  }
  return count;
}

export function octetToBinary(octet) {
  if (!Number.isInteger(octet) || octet < 0 || octet > 255) {
    throw new RangeError(`Invalid octet: ${octet}`);
  }
  return octet.toString(2).padStart(8, '0');
}

export function binaryToOctet(binStr) {
  if (typeof binStr !== 'string') return null;
  const cleaned = binStr.trim();
  if (!/^[01]{1,8}$/.test(cleaned)) return null;
  return Number.parseInt(cleaned, 2);
}

export function intToBinaryOctets(intVal) {
  const n = intVal >>> 0;
  return [
    octetToBinary((n >>> 24) & 0xff),
    octetToBinary((n >>> 16) & 0xff),
    octetToBinary((n >>> 8) & 0xff),
    octetToBinary(n & 0xff)
  ];
}

export function ipv4ToBinary(ipStr, separator = '.') {
  const ipInt = parseIpv4(ipStr);
  if (ipInt === null) return null;
  return intToBinaryOctets(ipInt).join(separator);
}

export function binaryToIpv4(binStr) {
  if (typeof binStr !== 'string') return null;
  const bitsOnly = binStr.replace(/[\s.]/g, '');
  if (!/^[01]{32}$/.test(bitsOnly)) return null;
  const octets = [];
  for (let i = 0; i < 32; i += 8) {
    octets.push(Number.parseInt(bitsOnly.slice(i, i + 8), 2));
  }
  return octets.join('.');
}

export function parseCidr(cidrStr) {
  if (typeof cidrStr !== 'string') return null;
  const parts = cidrStr.trim().split('/');
  if (parts.length !== 2) return null;
  const ipInt = parseIpv4(parts[0]);
  if (ipInt === null) return null;
  if (!/^\d{1,2}$/.test(parts[1])) return null;
  const prefix = Number(parts[1]);
  if (prefix < 0 || prefix > 32) return null;
  return { ipInt, ip: formatIpv4(ipInt), prefix };
}

/** The prefix length typed into a box, or null if it is not a number from 0 to 32. */
export function parsePrefix(text) {
  if (!/^\d{1,2}$/.test(text)) return null;
  const prefix = Number(text);
  return prefix <= 32 ? prefix : null;
}

export function classifyIpv4(ipInt) {
  const firstOctet = (ipInt >>> 24) & 0xff;
  const secondOctet = (ipInt >>> 16) & 0xff;

  let ipClass = 'A';
  if (firstOctet >= 128 && firstOctet <= 191) ipClass = 'B';
  else if (firstOctet >= 192 && firstOctet <= 223) ipClass = 'C';
  else if (firstOctet >= 224 && firstOctet <= 239) ipClass = 'D (Multicast)';
  else if (firstOctet >= 240) ipClass = 'E (Experimental)';

  let scope = 'Public';
  if (firstOctet === 10) scope = 'Private (RFC 1918)';
  else if (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) scope = 'Private (RFC 1918)';
  else if (firstOctet === 192 && secondOctet === 168) scope = 'Private (RFC 1918)';
  else if (firstOctet === 127) scope = 'Loopback (RFC 1122)';
  else if (firstOctet === 169 && secondOctet === 254) scope = 'Link-Local (APIPA)';
  else if (firstOctet === 100 && secondOctet >= 64 && secondOctet <= 127) scope = 'CGNAT (RFC 6598)';
  else if (firstOctet === 0) scope = 'This Network (RFC 1122)';
  else if (firstOctet >= 224 && firstOctet <= 239) scope = 'Multicast';
  else if (firstOctet >= 240) scope = 'Reserved';

  return { ipClass, scope };
}

export function calculateSubnet(ipStr, prefix) {
  const ipInt = parseIpv4(ipStr);
  if (ipInt === null) return null;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;

  const maskInt = prefixToMaskInt(prefix);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  const hostBits = 32 - prefix;
  const totalAddresses = 2 ** hostBits;

  let usableHosts;
  let firstHostInt;
  let lastHostInt;
  let note = null;

  if (prefix === 32) {
    usableHosts = 1;
    firstHostInt = networkInt;
    lastHostInt = networkInt;
    note = 'Host route (/32): represents a single IPv4 address.';
  } else if (prefix === 31) {
    usableHosts = 2;
    firstHostInt = networkInt;
    lastHostInt = broadcastInt;
    note = 'Point-to-point link (/31, RFC 3021): both addresses are usable hosts.';
  } else {
    usableHosts = totalAddresses - 2;
    firstHostInt = (networkInt + 1) >>> 0;
    lastHostInt = (broadcastInt - 1) >>> 0;
    if (prefix === 0) {
      note = 'Default route (/0): covers the entire IPv4 address space.';
    }
  }

  const { ipClass, scope } = classifyIpv4(ipInt);
  const ipBinary = intToBinaryOctets(ipInt);
  const maskBinary = intToBinaryOctets(maskInt);
  const networkBinary = intToBinaryOctets(networkInt);
  const broadcastBinary = intToBinaryOctets(broadcastInt);

  const ipBitsStr = ipBinary.join('');
  const bits = Array.from({ length: 32 }, (_, index) => ({
    index,
    bit: ipBitsStr[index],
    isNetwork: index < prefix,
    octetIndex: Math.floor(index / 8),
    bitInOctet: index % 8
  }));

  return {
    inputIp: formatIpv4(ipInt),
    prefix,
    cidr: `${formatIpv4(networkInt)}/${prefix}`,
    network: formatIpv4(networkInt),
    broadcast: formatIpv4(broadcastInt),
    firstHost: formatIpv4(firstHostInt),
    lastHost: formatIpv4(lastHostInt),
    mask: formatIpv4(maskInt),
    wildcard: formatIpv4(wildcardInt),
    totalAddresses,
    usableHosts,
    networkBits: prefix,
    hostBits,
    isNetworkAddress: ipInt === networkInt,
    isBroadcastAddress: prefix < 31 && ipInt === broadcastInt,
    ipClass,
    scope,
    note,
    binary: {
      ip: ipBinary,
      mask: maskBinary,
      network: networkBinary,
      broadcast: broadcastBinary
    },
    bits
  };
}
