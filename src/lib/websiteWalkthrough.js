/**
 * Data for the "what happens when you open a website" walkthrough.
 * The addresses come from ranges reserved for home networks and documentation,
 * and example.com is a domain reserved for examples.
 */

export const SITE_HOST = 'www.example.com';

export const NODES = {
  phone: { name: 'Your phone', address: '192.168.1.20' },
  dns: { name: 'DNS resolver', address: '192.0.2.53' },
  server: { name: 'Web server', address: '203.0.113.10' }
};

export const PHASES = [
  { id: 'dns', label: 'DNS', title: 'Find the address' },
  { id: 'tcp', label: 'TCP', title: 'Open a connection' },
  { id: 'tls', label: 'TLS', title: 'Make it private' },
  { id: 'http', label: 'HTTP', title: 'Get the page' }
];

export const STEPS = [
  {
    id: 'dns-query',
    phase: 'dns',
    from: 'phone',
    to: 'dns',
    chip: 'Query',
    title: 'Your phone asks for the address',
    message: `What is the IP address of ${SITE_HOST}?`,
    detail: 'DNS query over UDP, to port 53',
    explanation:
      'Computers reach each other by IP address, not by name. Your phone first checks the answers it remembers. If it has none, it asks a DNS resolver, usually run by your network provider or a public service.',
    canGoWrong:
      'If the resolver is unreachable or the DNS setting is wrong, sites do not open by name even though your data is on. The browser error usually mentions DNS.'
  },
  {
    id: 'dns-answer',
    phase: 'dns',
    from: 'dns',
    to: 'phone',
    chip: 'Answer',
    title: 'The resolver replies',
    message: `${SITE_HOST} is ${NODES.server.address}`,
    detail: 'DNS response: A record, TTL 300 seconds',
    explanation:
      'The resolver answers from its cache, or first asks other DNS servers: a root server, then a .com server, then the server in charge of the site. Your phone may reuse the answer for the TTL, here 5 minutes.',
    canGoWrong:
      'A mistyped or expired name gets "no such domain" (NXDOMAIN). If a site moves to a new server, an old cached answer points to the wrong place until its TTL runs out.'
  },
  {
    id: 'tcp-syn',
    phase: 'tcp',
    from: 'phone',
    to: 'server',
    chip: 'SYN',
    tcp: { seq: 1000 },
    title: 'Your phone requests a connection',
    message: 'SYN, seq=1000',
    detail: 'TCP from port 49822 to port 443',
    explanation:
      'TCP gives both sides a reliable, ordered connection. Your phone starts with SYN (synchronise) and a starting sequence number. Real devices pick a random number; 1000 keeps the maths easy.',
    canGoWrong:
      'If nothing comes back, your phone retries and then times out. The server may be down, or a firewall may be silently dropping the packet.'
  },
  {
    id: 'tcp-syn-ack',
    phase: 'tcp',
    from: 'server',
    to: 'phone',
    chip: 'SYN-ACK',
    tcp: { seq: 5000, ack: 1001 },
    title: 'The server agrees',
    message: 'SYN-ACK, seq=5000, ack=1001',
    detail: 'TCP from port 443 to port 49822',
    explanation:
      'The server sends its own starting number, 5000. ack=1001 means "I received your 1000, and I expect 1001 next".',
    canGoWrong:
      'A reset (RST) instead usually means "connection refused": the machine is reachable, but nothing is accepting connections on port 443.'
  },
  {
    id: 'tcp-ack',
    phase: 'tcp',
    from: 'phone',
    to: 'server',
    chip: 'ACK',
    tcp: { seq: 1001, ack: 5001 },
    title: 'The connection is open',
    message: 'ACK, seq=1001, ack=5001',
    detail: 'TCP connection established',
    explanation:
      'Your phone confirms the number the server sent. Both sides now know the other can send and receive. This is the three-way handshake.',
    canGoWrong:
      'If this ACK is lost, the server sends its SYN-ACK again. An attacker who sends many SYNs and never finishes can fill the server\'s queue (a SYN flood).'
  },
  {
    id: 'tls-client-hello',
    phase: 'tls',
    from: 'phone',
    to: 'server',
    chip: 'ClientHello',
    title: 'Your phone starts the secure setup',
    message: 'ClientHello',
    detail: 'TLS 1.3: supported ciphers, key share, server name',
    explanation:
      'Your phone lists the encryption methods it supports, sends its half of a key exchange, and names the site it wants. That name, called SNI, lets one server host many sites.',
    canGoWrong:
      'A very old phone or app may not support the TLS version the server requires, so the setup fails. SNI is usually not encrypted, so your network can see which site you asked for.'
  },
  {
    id: 'tls-server-hello',
    phase: 'tls',
    from: 'server',
    to: 'phone',
    chip: 'Certificate',
    encrypted: true,
    title: 'The server proves who it is',
    message: 'ServerHello, Certificate, Finished',
    detail: 'TLS 1.3: everything after ServerHello is encrypted',
    explanation: `The server picks a method and sends its half of the key exchange, so both sides can work out the same secret keys. Its certificate, plus a signature only the owner of that certificate can make, shows that it really is ${SITE_HOST}.`,
    canGoWrong:
      'An expired certificate, a wrong name, an unknown issuer, a wrong date on your phone or a Wi-Fi login page can cause a warning. Do not tap past it, especially for banking.'
  },
  {
    id: 'tls-finished',
    phase: 'tls',
    from: 'phone',
    to: 'server',
    chip: 'Finished',
    encrypted: true,
    title: 'Both sides are ready',
    message: 'Finished',
    detail: 'TLS 1.3 encrypted channel established',
    explanation:
      'Your phone has checked the certificate against the authorities it trusts, and confirms that both sides have the same keys. It can send its first request straight away.',
    canGoWrong:
      'If setup messages were changed on the way, this check fails and the connection is dropped. A padlock means the connection is private, not that the site is honest: scam sites can have one too.'
  },
  {
    id: 'http-request',
    phase: 'http',
    from: 'phone',
    to: 'server',
    chip: 'GET /',
    encrypted: true,
    title: 'Your browser asks for the page',
    message: `GET / HTTP/1.1, Host: ${SITE_HOST}`,
    detail: 'HTTP request inside TLS',
    explanation:
      'GET is the method, / is the home page, and Host says which site you want. Someone watching the network sees encrypted bytes, not this text.',
    canGoWrong:
      'A weak signal can lose packets. TCP sends them again, so the page feels slow rather than broken. If the signal stays down, the request times out.'
  },
  {
    id: 'http-response',
    phase: 'http',
    from: 'server',
    to: 'phone',
    chip: '200 OK',
    encrypted: true,
    title: 'The page arrives',
    message: 'HTTP/1.1 200 OK, then the HTML',
    detail: 'Status code, headers, then the page itself',
    explanation:
      'The code 200 means success. Your browser reads the HTML, then requests the images, styles and scripts it mentions, often over the same connection.',
    canGoWrong:
      '404 means the page was not found, 500 means the server failed, and 301 or 302 sends you to another address. Large images and videos are what use up your data.'
  }
];

export function firstStepOfPhase(phaseId) {
  return STEPS.findIndex((step) => step.phase === phaseId);
}
