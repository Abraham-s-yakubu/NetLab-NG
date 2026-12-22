/**
 * Data and search for the reference cards. Everything ships with the app, so it
 * works offline.
 */
import { calculateSubnet, parseCidr, parseIpv4, prefixToMaskInt } from './subnetting.js';

const port = (number, name, transport, use) => ({ number, name, transport, use });

export const PORTS = [
  port(20, 'FTP data', 'TCP', 'Carries files in active-mode FTP'),
  port(21, 'FTP control', 'TCP', 'FTP login and commands'),
  port(22, 'SSH', 'TCP', 'Encrypted remote login; also SFTP and SCP'),
  port(23, 'Telnet', 'TCP', 'Remote login in plain text; avoid it'),
  port(25, 'SMTP', 'TCP', 'Sending mail between mail servers'),
  port(49, 'TACACS+', 'TCP', 'Login control for network devices'),
  port(53, 'DNS', 'UDP and TCP', 'Turns names into addresses'),
  port(67, 'DHCP server', 'UDP', 'Server side of automatic IP settings'),
  port(68, 'DHCP client', 'UDP', 'Client side of automatic IP settings'),
  port(69, 'TFTP', 'UDP', 'Simple file transfer with no login'),
  port(80, 'HTTP', 'TCP', 'Web pages without encryption'),
  port(110, 'POP3', 'TCP', 'Downloading mail from a server'),
  port(123, 'NTP', 'UDP', 'Keeping clocks in time'),
  port(143, 'IMAP', 'TCP', 'Reading mail that stays on the server'),
  port(161, 'SNMP', 'UDP', 'Monitoring and managing devices'),
  port(162, 'SNMP trap', 'UDP', 'Alerts sent by devices to a monitor'),
  port(389, 'LDAP', 'TCP and UDP', 'Directory lookups, such as user accounts'),
  port(443, 'HTTPS', 'TCP; UDP for HTTP/3', 'Encrypted web pages'),
  port(445, 'SMB', 'TCP', 'Windows file and printer sharing'),
  port(514, 'Syslog', 'UDP', 'Sending log messages to a log server'),
  port(587, 'SMTP submission', 'TCP', 'Mail apps sending mail, with login'),
  port(636, 'LDAPS', 'TCP', 'LDAP protected by TLS'),
  port(993, 'IMAPS', 'TCP', 'IMAP protected by TLS'),
  port(995, 'POP3S', 'TCP', 'POP3 protected by TLS'),
  port(1812, 'RADIUS authentication', 'UDP', 'Checking logins, for example on Wi-Fi'),
  port(1813, 'RADIUS accounting', 'UDP', 'Recording who used the network'),
  port(3306, 'MySQL', 'TCP', 'MySQL database connections'),
  port(3389, 'RDP', 'TCP and UDP', 'Windows Remote Desktop'),
  port(5060, 'SIP', 'UDP and TCP', 'Setting up internet phone calls'),
  port(5061, 'SIP over TLS', 'TCP', 'Encrypted call setup')
];

export const PORT_RANGES = [
  { range: '0 to 1023', name: 'Well-known ports', use: 'Assigned to common services' },
  { range: '1024 to 49151', name: 'Registered ports', use: 'Registered by applications' },
  { range: '49152 to 65535', name: 'Dynamic ports', use: 'Temporary source ports' }
];

/** Protocols that sit directly on IP and are identified by number, not by port. */
export const IP_PROTOCOLS = [
  { number: 1, name: 'ICMP', use: 'Ping and error messages' },
  { number: 6, name: 'TCP', use: 'Reliable, ordered delivery' },
  { number: 17, name: 'UDP', use: 'Fast delivery with no guarantee' },
  { number: 50, name: 'ESP', use: 'Encrypted IPsec traffic' },
  { number: 88, name: 'EIGRP', use: 'Routing protocol' },
  { number: 89, name: 'OSPF', use: 'Routing protocol' }
];

const osi = (number, name, pdu, examples) => ({ number, name, pdu, examples });

/** The four-layer TCP/IP model, each with the OSI layers it covers. */
export const LAYER_GROUPS = [
  {
    tcpIp: 'Application',
    osi: [
      osi(7, 'Application', 'Data', 'HTTP, DNS, SMTP, SSH'),
      osi(6, 'Presentation', 'Data', 'Formats and encryption, such as JPEG; TLS is often placed here'),
      osi(5, 'Session', 'Data', 'Starting, keeping and ending conversations')
    ]
  },
  {
    tcpIp: 'Transport',
    osi: [osi(4, 'Transport', 'Segment (TCP) or datagram (UDP)', 'TCP, UDP, port numbers')]
  },
  {
    tcpIp: 'Internet',
    osi: [osi(3, 'Network', 'Packet', 'IP, ICMP, routers')]
  },
  {
    tcpIp: 'Network access',
    osi: [
      osi(2, 'Data link', 'Frame', 'Ethernet, Wi-Fi MAC addresses, switches'),
      osi(1, 'Physical', 'Bits', 'Cables, radio signals, hubs')
    ]
  }
];

const range = (cidr, name, use, isPrivate = false) => ({ cidr, name, use, isPrivate });

export const ADDRESS_RANGES = [
  range('10.0.0.0/8', 'Private (RFC 1918)', 'Large private networks', true),
  range('172.16.0.0/12', 'Private (RFC 1918)', 'Stops at 172.31, not 172.255', true),
  range('192.168.0.0/16', 'Private (RFC 1918)', 'Home and small office networks', true),
  range('100.64.0.0/10', 'Carrier-grade NAT', 'Used inside providers, often mobile networks'),
  range('127.0.0.0/8', 'Loopback', 'Your own device'),
  range('169.254.0.0/16', 'Link-local (APIPA)', 'Self-assigned when DHCP gives no answer'),
  range('224.0.0.0/4', 'Multicast', 'One sender to a group of receivers'),
  range('240.0.0.0/4', 'Reserved', 'Not for normal use'),
  range('255.255.255.255/32', 'Limited broadcast', 'Every device on the local network'),
  range('0.0.0.0/8', 'This network', 'Used before a device has an address'),
  range('192.0.2.0/24', 'Documentation', 'Examples in books and guides'),
  range('198.51.100.0/24', 'Documentation', 'Examples in books and guides'),
  range('203.0.113.0/24', 'Documentation', 'Examples in books and guides')
].map((item) => {
  const { ipInt, prefix } = parseCidr(item.cidr);
  const subnet = calculateSubnet(item.cidr.split('/')[0], prefix);
  return { ...item, ipInt, prefix, first: subnet.network, last: subnet.broadcast };
});

/** The most specific special range holding this address, or null if none does. */
export function rangeForAddress(address) {
  const ip = parseIpv4(address);
  if (ip === null) return null;

  const matches = ADDRESS_RANGES.filter(
    ({ ipInt, prefix }) => (ip & prefixToMaskInt(prefix)) >>> 0 === ipInt
  );
  return matches.sort((a, b) => b.prefix - a.prefix)[0] ?? null;
}

const words = (text) => String(text).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** True when every word typed is the start of some word in the fields. */
export function matches(query, fields) {
  const haystack = words(fields.join(' '));
  return words(query).every((term) => haystack.some((word) => word.startsWith(term)));
}

export function searchReference(query) {
  const text = query.trim();
  const isAddress = parseIpv4(text) !== null;
  const found = isAddress ? rangeForAddress(text) : null;
  const filter = (items, fields) =>
    isAddress ? [] : items.filter((item) => matches(text, fields(item)));

  return {
    address: isAddress ? { input: text, range: found } : null,
    ports: filter(PORTS, (p) => ['port', p.number, p.name, p.transport, p.use]),
    portRanges: filter(PORT_RANGES, (r) => ['port range', r.range, r.name, r.use]),
    protocols: filter(IP_PROTOCOLS, (p) => ['protocol number', p.number, p.name, p.use]),
    layers: LAYER_GROUPS.map((group) => ({
      ...group,
      osi: filter(group.osi, (layer) => [
        'OSI TCP/IP layer',
        layer.number,
        `L${layer.number}`,
        layer.name,
        layer.pdu,
        layer.examples,
        group.tcpIp
      ])
    })).filter((group) => group.osi.length > 0),
    ranges: isAddress
      ? found ? [found] : []
      : filter(ADDRESS_RANGES, (r) => ['address range', r.cidr, r.first, r.last, r.name, r.use])
  };
}
