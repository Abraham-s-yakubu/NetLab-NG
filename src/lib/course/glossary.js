/** Plain meanings behind the tap-to-explain words in lessons. */

export const GLOSSARY = {
  device: {
    term: 'device',
    meaning: 'Anything that joins a network: a phone, laptop, printer, TV and so on.'
  },
  network: {
    term: 'network',
    meaning: 'Two or more devices connected so they can send data to each other.'
  },
  wifi: {
    term: 'Wi-Fi',
    meaning: 'A way of joining a network by radio instead of a cable.'
  },
  router: {
    term: 'router',
    meaning: 'A device that passes data from one network to another.'
  },
  lan: {
    term: 'LAN',
    meaning: 'Local Area Network: the network in one place, such as a home or an office.'
  },
  internet: {
    term: 'internet',
    meaning: 'A huge number of networks around the world, joined together.'
  },
  isp: {
    term: 'ISP',
    meaning: 'Internet Service Provider: the company that connects you to the internet.'
  },
  ip: {
    term: 'IP address',
    meaning: 'The number that says where to deliver data for a device.'
  },
  octet: {
    term: 'octet',
    meaning: 'One of the four numbers in an IPv4 address. It is 8 bits, so it goes from 0 to 255.'
  },
  bit: {
    term: 'bit',
    meaning: 'The smallest piece of computer data: a 0 or a 1.'
  },
  dhcp: {
    term: 'DHCP',
    meaning: 'The service, usually on your router, that gives devices their addresses automatically.'
  },
  private: {
    term: 'private address',
    meaning: 'An address used only inside a local network. Other networks can use it too.'
  },
  public: {
    term: 'public address',
    meaning: 'An address that is unique on the internet, so data can be sent to it from anywhere.'
  },
  nat: {
    term: 'NAT',
    meaning: 'Network Address Translation: the router swaps private addresses for a public one.'
  },
  mask: {
    term: 'subnet mask',
    meaning: 'A number that shows which part of an IP address names the network.'
  },
  gateway: {
    term: 'default gateway',
    meaning: 'The address a device sends data to when the destination is on another network.'
  },
  broadcast: {
    term: 'broadcast address',
    meaning: 'The last address in a network. Data sent to it goes to every device there.'
  },
  host: {
    term: 'host',
    meaning: 'A device that sends or receives data for a user or service, such as a phone or server.'
  },
  switch: {
    term: 'switch',
    meaning: 'A device that joins wired devices in one network and forwards data by MAC address.'
  },
  ap: {
    term: 'access point',
    meaning: 'A device that lets others join a network by Wi-Fi.'
  },
  modem: {
    term: 'modem',
    meaning: 'A device that converts the signal on a provider’s line into network data.'
  },
  packet: {
    term: 'packet',
    meaning: 'A small piece of data with addresses attached.'
  },
  protocol: {
    term: 'protocol',
    meaning: 'An agreed set of rules for communicating.'
  },
  header: {
    term: 'header',
    meaning: 'Information added in front of data, such as addresses.'
  },
  bandwidth: {
    term: 'bandwidth',
    meaning: 'The most data a link can carry each second.'
  },
  latency: {
    term: 'latency',
    meaning: 'The time data takes to get there, measured in milliseconds.'
  },
  mac: {
    term: 'MAC address',
    meaning: 'The address of a network connection, used on the local link.'
  },
  macTable: {
    term: 'MAC address table',
    meaning: 'A switch’s list of which MAC address is on which port.'
  },
  arp: {
    term: 'ARP',
    meaning: 'Address Resolution Protocol: finds the MAC address for a local IPv4 address.'
  },
  subnet: {
    term: 'subnet',
    meaning: 'A smaller network made by splitting a larger one.'
  },
  routingTable: {
    term: 'routing table',
    meaning: 'A router’s list of networks and where to send data for each.'
  },
  defaultRoute: {
    term: 'default route',
    meaning: 'The entry used when no other one matches.'
  },
  ttl: {
    term: 'TTL',
    meaning: 'Time To Live: a counter that stops a packet travelling for ever.'
  },
  port: {
    term: 'port',
    meaning: 'A number that picks out a program or service on a device.'
  },
  tcp: {
    term: 'TCP',
    meaning: 'Transmission Control Protocol: reliable, ordered delivery.'
  },
  udp: {
    term: 'UDP',
    meaning: 'User Datagram Protocol: quick delivery with no resending.'
  },
  lease: {
    term: 'lease',
    meaning: 'The time for which DHCP lends an address.'
  },
  dns: {
    term: 'DNS',
    meaning: 'Domain Name System: looks up the address for a name.'
  },
  resolver: {
    term: 'resolver',
    meaning: 'A DNS server that finds answers on your behalf.'
  },
  cache: {
    term: 'cache',
    meaning: 'A temporary store of recent answers.'
  },
  http: {
    term: 'HTTP',
    meaning: 'The protocol browsers and web servers use to talk.'
  },
  tls: {
    term: 'TLS',
    meaning: 'Transport Layer Security: encrypts a connection.'
  },
  ssid: {
    term: 'SSID',
    meaning: 'The name of a Wi-Fi network.'
  },
  wpa: {
    term: 'WPA3',
    meaning: 'The newest common standard for protecting Wi-Fi.'
  },
  firewall: {
    term: 'firewall',
    meaning: 'Software or a device that allows or blocks traffic by rules.'
  },
  phishing: {
    term: 'Phishing',
    meaning: 'A trick that imitates someone trusted to steal information or money.'
  },
  vpn: {
    term: 'VPN',
    meaning: 'Virtual Private Network: an encrypted tunnel across another network.'
  },
  pan: {
    term: 'PAN',
    meaning: 'Personal Area Network: the devices around one person.'
  },
  wan: {
    term: 'WAN',
    meaning: 'Wide Area Network: joins places that are far apart.'
  },
  server: {
    term: 'server',
    meaning: 'A computer or program that holds things and answers requests.'
  },
  topology: {
    term: 'topology',
    meaning: 'The pattern in which devices are joined.'
  },
  ethernet: {
    term: 'Ethernet',
    meaning: 'The common standard for wired local networks.'
  },
  fibre: {
    term: 'Fibre',
    meaning: 'A thin glass thread that carries data as light.'
  },
  hub: {
    term: 'hub',
    meaning: 'An old device that repeats everything to all its other ports.'
  },
  osi: {
    term: 'OSI model',
    meaning: 'Open Systems Interconnection: a seven-layer description of networking.'
  },
  tcpip: {
    term: 'TCP/IP model',
    meaning: 'The four-layer description that matches how the internet works.'
  },
  frame: {
    term: 'frame',
    meaning: 'Data as sent across one link, with MAC addresses.'
  },
  ipv6: {
    term: 'IPv6',
    meaning: 'Internet Protocol version 6, with 128-bit addresses.'
  }
};
