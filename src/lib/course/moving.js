/** Unit 3: getting data from one network to another, and to the right program. */

export const routing = {
  id: 'routing',
  title: 'Routers and routing',
  summary: 'How data finds its way between networks.',
  hook: 'No single device knows the whole internet. So how does anything arrive?',
  cards: [
    {
      heading: 'The way out',
      text: 'Before sending, a device checks whether the destination is on its own network. If not, it hands the data to its [[gateway]], a router.',
      picture: {
        type: 'chain',
        label: 'Data passes through two routers to reach a server',
        nodes: [
          { icon: 'laptop', label: 'You' },
          { icon: 'router', label: 'Gateway' },
          { icon: 'router', label: 'More routers' },
          { icon: 'server', label: 'Server' }
        ]
      }
    },
    {
      heading: 'The routing table',
      text: 'A router keeps a [[routingTable|routing table]]: a list of networks and where to send data for each. The [[defaultRoute|default route]], written 0.0.0.0/0, covers everything not listed.',
      picture: {
        type: 'rows',
        label: 'A small routing table',
        rows: [
          { key: '192.168.1.0/24', value: 'Home side' },
          { key: '192.168.2.0/24', value: 'Office side' },
          { key: '0.0.0.0/0', value: 'To the provider' }
        ]
      }
    },
    {
      heading: 'The most exact match wins',
      text: 'An address can match several entries. The router picks the one with the longest prefix, the most exact. So 10.1.0.0/16 beats 10.0.0.0/8 for 10.1.2.3.'
    },
    {
      heading: 'Hop by hop',
      text: 'No router plans the whole trip. Each only chooses the next hop. Every packet has a [[ttl|TTL]] that drops by one at each router, so a packet caught in a loop is eventually thrown away. The command tracert (traceroute on Linux) shows the hops.'
    },
    {
      heading: 'Filling the table',
      text: 'A person can type routes in, called static routing. Routers can also tell each other about networks using routing protocols, such as OSPF inside organisations and BGP between providers.'
    },
    {
      heading: 'Your turn: you are the router',
      activity: {
        type: 'sort',
        prompt: 'Home is 192.168.1.0/24 and Office is 192.168.2.0/24. Everything else takes the default route. Where does each packet go?',
        groups: ['Home', 'Office', 'Default'],
        items: [
          ['192.168.1.9', 0],
          ['192.168.2.40', 1],
          ['8.8.8.8', 2],
          ['192.168.1.250', 0],
          ['192.168.3.1', 2],
          ['192.168.2.1', 1]
        ],
        done: 'Use the exact match if there is one, else the default.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Where does a computer send data meant for another network?',
      options: ['To its default gateway', 'To every device nearby', 'Straight to the far computer'],
      answer: 0,
      why: 'The gateway is the router that leads out of the local network.'
    },
    {
      prompt: 'What is the route 0.0.0.0/0 for?',
      options: ['Data that stays on the router itself', 'Data that matches no other entry', 'Data that must be thrown away'],
      answer: 1,
      why: 'It is the default route, the least exact match of all.'
    },
    {
      prompt: 'A table holds 10.0.0.0/8 and 10.1.0.0/16. Which is used for 10.1.2.3?',
      options: ['10.0.0.0/8', 'Both, taking turns', '10.1.0.0/16'],
      answer: 2,
      why: 'Both match, and the longer prefix is more exact.'
    },
    {
      prompt: 'What happens when a packet’s TTL reaches zero?',
      options: ['It is sent again from the start', 'The router drops it', 'It goes to the default gateway'],
      answer: 1,
      why: 'This stops packets circling for ever. The router usually tells the sender.'
    }
  ],
  recap: [
    'Traffic for other networks goes to the default gateway.',
    'Routers pick the most exact entry in their routing table.',
    'TTL stops packets from looping for ever.'
  ],
  tryIt: { page: 'home', label: 'Follow data through a router' }
};

export const ports = {
  id: 'ports',
  title: 'Ports, TCP and UDP',
  summary: 'How data reaches the right program.',
  hook: 'One phone runs chat, music and a browser at once. How do the replies not get mixed up?',
  cards: [
    {
      heading: 'Which program?',
      text: 'The IP address gets data to a device. The [[port]] number gets it to the right program there. Think of a building’s street address, then a room number.',
      picture: {
        type: 'parts',
        label: '203.0.113.10 says which device; 443 says which service',
        parts: [
          { value: '203.0.113.10', note: 'which device', tone: 'net' },
          { value: '443', note: 'which service', tone: 'host' }
        ]
      }
    },
    {
      heading: 'TCP: careful delivery',
      text: '[[tcp|TCP]] sets up a connection first, numbers the data, and resends what is lost. It suits web pages, email and downloads, where every byte matters. Many websites now use HTTP/3, which runs over UDP and does its own resending.',
      picture: {
        type: 'steps',
        label: 'The TCP three-way handshake',
        steps: ['SYN: “Can we talk?”', 'SYN-ACK: “Yes. Can you hear me?”', 'ACK: “I can. Here it comes.”']
      }
    },
    {
      heading: 'UDP: quick delivery',
      text: '[[udp|UDP]] just sends, with no setup and no resending. Voice calls, live video and games use it, because a late piece is no use. Ordinary DNS lookups usually use it too.'
    },
    {
      heading: 'Ports worth knowing',
      text: 'Servers listen on agreed numbers, so your browser knows where to knock.',
      picture: {
        type: 'rows',
        label: 'Common port numbers',
        rows: [
          { key: '22', value: 'SSH: remote command line' },
          { key: '25', value: 'SMTP: mail between servers' },
          { key: '53', value: 'DNS: name lookups' },
          { key: '67, 68', value: 'DHCP: getting an address' },
          { key: '80', value: 'HTTP: web pages' },
          { key: '443', value: 'HTTPS: secure web pages' }
        ]
      }
    },
    {
      heading: 'Many conversations at once',
      text: 'Your device picks its own temporary port for each connection, so two browser tabs do not mix. A home router also uses port numbers to remember which device each [[nat]] reply belongs to.'
    },
    {
      heading: 'Your turn: knock on the right door',
      activity: {
        type: 'match',
        prompt: 'Match each service with its port.',
        pairs: [['SSH', '22'], ['DNS', '53'], ['HTTP', '80'], ['HTTPS', '443']],
        done: 'These four come up again and again.'
      }
    },
    {
      heading: 'Your turn: careful or quick?',
      activity: {
        type: 'sort',
        prompt: 'Which suits each job better?',
        groups: ['TCP', 'UDP'],
        items: [
          ['Downloading a PDF', 0],
          ['A live voice call', 1],
          ['Sending an email', 0],
          ['Player positions in an online game', 1],
          ['Loading a bank statement', 0]
        ],
        done: 'TCP when every byte matters; UDP when late is useless.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which port does HTTPS normally use?',
      options: ['80', '53', '443'],
      answer: 2,
      why: '443 is HTTPS. 80 is plain HTTP and 53 is DNS.'
    },
    {
      prompt: 'Which suits a live voice call?',
      options: ['UDP, because late sound is no use', 'TCP, because it resends everything', 'Neither, because calls have no ports'],
      answer: 0,
      why: 'A call would rather skip a lost moment than pause to get it back.'
    },
    {
      prompt: 'What is the first message of a TCP handshake?',
      options: ['ACK', 'SYN', 'SYN-ACK'],
      answer: 1,
      why: 'The order is SYN, then SYN-ACK, then ACK.'
    },
    {
      prompt: 'What does a port number pick out?',
      options: ['A socket on the back of a switch', 'A city where the server is', 'A program or service on a device'],
      answer: 2,
      why: 'A network port number is different from a physical port for a cable.'
    }
  ],
  recap: [
    'IP finds the device; the port finds the program.',
    'TCP is reliable; UDP is quick.',
    'HTTP is 80, HTTPS is 443, DNS is 53.'
  ],
  tryIt: { page: 'cards', label: 'See more port numbers' }
};
