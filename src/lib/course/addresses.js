/** Unit 2: the addresses that get data to the right device. */

export const macAddresses = {
  id: 'mac-addresses',
  title: 'MAC addresses and switches',
  summary: 'How data finds a device on the same network.',
  hook: 'Twenty phones share one Wi-Fi. How does the right one get your message?',
  cards: [
    {
      heading: 'A second address',
      text: 'Every network connection has a [[mac|MAC address]], used to deliver data on the local network. It is 48 bits, written as six pairs like 3C:22:FB:4A:91:0E. Phones often use a random one for each Wi-Fi network, for privacy.'
    },
    {
      heading: 'Two addresses, two jobs',
      text: 'The IP address says where data is finally going. The MAC address says who receives it on this link. At every router the MAC addresses are replaced for the next link.',
      picture: {
        type: 'rows',
        label: 'IP address compared with MAC address',
        rows: [
          { key: 'IP address', value: 'The final destination' },
          { key: 'MAC address', value: 'The next stop only' }
        ]
      }
    },
    {
      heading: 'How a switch learns',
      text: 'A switch notes which MAC address it hears on which port, in its [[macTable|MAC address table]]. Then it can send data out of just the right port.',
      picture: {
        type: 'steps',
        label: 'What a switch does with arriving data',
        steps: ['Data arrives on port 1', 'Note the sender’s MAC address against port 1', 'Known receiver: send out of its port only', 'Unknown receiver: send out of all other ports']
      }
    },
    {
      heading: 'Finding the MAC: ARP',
      text: 'A device may know a neighbour’s IP address but not its MAC address. It uses [[arp|ARP]]: it asks everyone on the local network, and the owner of that IP replies. On a computer, the command arp -a lists recent answers.',
      picture: {
        type: 'chain',
        label: 'A laptop asks who has an IP address and the router replies',
        nodes: [
          { icon: 'laptop', label: 'Who has .1?' },
          { icon: 'switch', label: 'Sent to all' },
          { icon: 'router', label: 'I have .1' }
        ]
      }
    },
    {
      heading: 'Your turn: find the neighbour',
      activity: {
        type: 'order',
        prompt: 'A laptop wants to reach its router. Put the steps in order.',
        items: [
          'Laptop knows the router’s IP, not its MAC',
          'Laptop asks everyone: “Who has this IP?”',
          'The router replies with its MAC address',
          'Laptop sends the data to that MAC'
        ],
        done: 'That question and reply is ARP.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which address does a switch use to choose a port?',
      options: ['The IP address', 'The website name', 'The MAC address'],
      answer: 2,
      why: 'A switch learns which MAC address is on which port.'
    },
    {
      prompt: 'What does ARP find?',
      options: ['The MAC address that belongs to an IP address', 'The IP address that belongs to a website name', 'The fastest road to another network'],
      answer: 0,
      why: 'ARP links a local IP address to its MAC address. Names are the job of DNS.'
    },
    {
      prompt: 'Data crosses three routers. Which addresses change on every link?',
      options: ['The IP addresses', 'The MAC addresses', 'Neither of them'],
      answer: 1,
      why: 'Each link has its own sender and next receiver. IP addresses name the two ends, except where NAT changes them.'
    },
    {
      prompt: 'A switch does not yet know the receiver’s MAC address. What does it do?',
      options: ['Throws the data away', 'Sends it out of all other ports', 'Sends it to the internet'],
      answer: 1,
      why: 'It floods the data, then learns the port when the receiver replies.'
    }
  ],
  recap: [
    'MAC addresses deliver on the local link; IP addresses name the two ends.',
    'Switches learn MAC addresses by watching who sends.',
    'ARP turns a local IP address into a MAC address.'
  ],
  tryIt: { page: 'cards', label: 'See the layers in the cards' }
};

export const ipAddresses = {
  id: 'ip-addresses',
  title: 'IP addresses',
  summary: 'How data finds the right device.',
  hook: 'A letter needs a house address. What does data need?',
  cards: [
    {
      heading: 'An address for every device',
      text: 'To deliver a parcel you need a house address. To deliver data you need an [[ip]]. Two devices on the same network must not share one. Your router usually hands them out for you, using [[dhcp]].',
      picture: {
        type: 'chain',
        label: 'A laptop with one address sends data to a printer with another',
        nodes: [
          { icon: 'laptop', label: '192.168.1.20' },
          { icon: 'printer', label: '192.168.1.200' }
        ]
      }
    },
    {
      heading: 'Four numbers',
      text: 'The common kind, IPv4, is four numbers separated by dots. Each one is an [[octet]]: 8 [[bit|bits]], so it can be 0 to 255. There is also a newer, longer kind called IPv6.',
      picture: {
        type: 'parts',
        label: 'The address 192.168.1.20 split into its four numbers',
        parts: [
          { value: '192', note: '0–255', tone: 'net' },
          { value: '168', note: '0–255', tone: 'net' },
          { value: '1', note: '0–255', tone: 'net' },
          { value: '20', note: '0–255', tone: 'net' }
        ]
      }
    },
    {
      heading: 'Private and public',
      text: 'A [[private]] works only inside a local network. Three ranges are private: those starting 10, 172.16 to 172.31, and 192.168. To reach the internet, your router uses [[nat]] to send your data from a [[public]]. Many providers also share one public address between several customers.',
      picture: {
        type: 'chain',
        label: 'A phone with a private address reaches the internet through a router with a public address',
        nodes: [
          { icon: 'phone', label: 'Private' },
          { icon: 'router', label: 'NAT' },
          { icon: 'globe', label: 'Public' }
        ]
      }
    },
    {
      heading: 'Your turn: private or public?',
      activity: {
        type: 'sort',
        prompt: 'Where does each address belong?',
        groups: ['Private', 'Public'],
        items: [
          ['192.168.0.5', 0],
          ['8.8.8.8', 1],
          ['10.44.1.9', 0],
          ['172.20.3.3', 0],
          ['1.1.1.1', 1],
          ['172.32.0.1', 1]
        ],
        done: 'Private ranges: 10, 172.16 to 172.31, and 192.168.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which is a valid IPv4 address?',
      options: ['192.168.300.5', '10.1.1', '192.168.1.20'],
      answer: 2,
      why: 'It has four numbers and none is above 255.'
    },
    {
      prompt: 'What is the biggest number allowed in one part of an IPv4 address?',
      options: ['100', '255', '999'],
      answer: 1,
      why: 'Each part is 8 bits, which can count from 0 to 255.'
    },
    {
      prompt: 'Which of these is a private address?',
      options: ['192.168.0.10', '8.8.8.8', '172.32.0.1'],
      answer: 0,
      why: 'It starts with 192.168. The private 172 range stops at 172.31.'
    }
  ],
  recap: [
    'IPv4 is four numbers from 0 to 255.',
    '10, 172.16–172.31 and 192.168 addresses are private.',
    'NAT lets private addresses reach the internet through a public one.'
  ],
  tryIt: { page: 'game', label: 'Make numbers out of bits' }
};

export const subnetMasks = {
  id: 'subnet-masks',
  title: 'Subnet masks',
  summary: 'Which part of an address names the network.',
  hook: 'Your phone must decide: is the printer next door, or across the world?',
  cards: [
    {
      heading: 'Street and house number',
      text: 'An IP address has two parts. The first names the network, like a street. The rest names the device, like a house number. The [[mask]] shows where one part ends and the other begins.',
      picture: {
        type: 'parts',
        label: 'With mask 255.255.255.0, the network part of 192.168.1.20 is 192.168.1 and the device part is 20',
        parts: [
          { value: '192', note: '255', tone: 'net' },
          { value: '168', note: '255', tone: 'net' },
          { value: '1', note: '255', tone: 'net' },
          { value: '20', note: '0', tone: 'host' }
        ],
        legend: 'Top: address. Bottom: mask. Teal is the network, amber is the device.'
      }
    },
    {
      heading: 'Reading 255.255.255.0',
      text: 'Where the mask says 255, that number belongs to the network. Where it says 0, it belongs to the device. People also write this mask as /24, because the first 24 bits name the network. Other masks split in the middle of a number.'
    },
    {
      heading: 'Near or far?',
      text: 'If two devices have the same network part, they can send data to each other directly. If not, the sender passes the data to its [[gateway]], which is usually the router.',
      picture: {
        type: 'chain',
        label: 'Data for another network goes through the router',
        nodes: [
          { icon: 'laptop', label: '192.168.1.20' },
          { icon: 'router', label: 'Gateway' },
          { icon: 'server', label: 'Another network' }
        ]
      }
    },
    {
      heading: 'Two addresses are taken',
      text: 'In 192.168.1.0/24, the address ending .0 names the network itself and the one ending .255 is the [[broadcast]]. That leaves 254 addresses, .1 to .254, for devices. The router uses one of them.',
      picture: {
        type: 'parts',
        label: 'Address 0 names the network, 1 to 254 are for devices, 255 is broadcast',
        parts: [
          { value: '.0', note: 'network', tone: 'net' },
          { value: '.1–.254', note: 'devices', tone: 'host' },
          { value: '.255', note: 'broadcast', tone: 'net' }
        ]
      }
    },
    {
      heading: 'Your turn: near or far?',
      activity: {
        type: 'sort',
        prompt: 'You are 192.168.1.20 with mask 255.255.255.0. Is each address on your network?',
        groups: ['Same network', 'Different'],
        items: [
          ['192.168.1.200', 0],
          ['192.168.2.20', 1],
          ['192.168.1.1', 0],
          ['10.168.1.20', 1],
          ['192.168.1.99', 0],
          ['192.169.1.20', 1]
        ],
        done: 'With /24, the first three numbers must all match.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'With mask 255.255.255.0, what is the network part of 192.168.1.20?',
      options: ['192.168', '192.168.1', '20'],
      answer: 1,
      why: 'The mask has 255 in the first three places, so those three numbers name the network.'
    },
    {
      prompt: 'Your laptop is 192.168.1.20 with mask 255.255.255.0. Which address is on the same network?',
      options: ['192.168.2.20', '10.168.1.20', '192.168.1.200'],
      answer: 2,
      why: 'It also starts with 192.168.1. The last number does not have to match.'
    },
    {
      prompt: 'In a /24 network, how many addresses can devices use?',
      options: ['254', '256', '24'],
      answer: 0,
      why: 'There are 256 addresses, less the network address and the broadcast address.'
    }
  ],
  recap: [
    'The mask marks which part of an address names the network.',
    '255.255.255.0 is /24: the first three numbers name the network.',
    'Data for another network goes to the default gateway.'
  ],
  tryIt: { page: 'cidr', label: 'Try masks in the calculator' }
};

export const subnetting = {
  id: 'subnetting',
  title: 'Splitting a network',
  summary: 'Subnetting, one step at a time.',
  hook: 'A school wants students, staff and visitors kept apart, using one block of addresses. How?',
  cards: [
    {
      heading: 'Why split?',
      text: 'One large network is noisy and hard to control. Splitting it into [[subnet|subnets]] keeps departments apart, limits broadcasts, and lets a router decide who may reach whom.',
      picture: {
        type: 'chain',
        label: 'A staff network and a guest network joined by a router',
        nodes: [
          { icon: 'laptop', label: 'Staff' },
          { icon: 'router', label: 'Router' },
          { icon: 'phone', label: 'Guests' }
        ]
      }
    },
    {
      heading: 'Borrow bits',
      text: 'A /24 leaves 8 bits for devices. Lend some to the network part and you get more, smaller networks. Each bit you borrow doubles the networks and halves their size.',
      picture: {
        type: 'rows',
        label: 'Ways to split a /24',
        rows: [
          { key: '/24', value: '1 network of 254 devices' },
          { key: '/25', value: '2 networks of 126' },
          { key: '/26', value: '4 networks of 62' },
          { key: '/27', value: '8 networks of 30' },
          { key: '/28', value: '16 networks of 14' }
        ]
      }
    },
    {
      heading: 'Find the blocks',
      text: 'Take the mask’s last number from 256. For /26 the mask ends in 192, so blocks are 64 addresses each. The subnets start at .0, .64, .128 and .192.'
    },
    {
      heading: 'A worked example',
      text: 'Where is 192.168.1.100/26? It falls in the block from .64 to .127. So the network is .64, the broadcast is .127, and devices use .65 to .126.',
      picture: {
        type: 'parts',
        label: 'Network .64, devices .65 to .126, broadcast .127',
        parts: [
          { value: '.64', note: 'network', tone: 'net' },
          { value: '.65–.126', note: 'devices', tone: 'host' },
          { value: '.127', note: 'broadcast', tone: 'net' }
        ]
      }
    },
    {
      heading: 'The formula',
      text: 'With h device bits, a subnet holds 2 to the power h addresses. Two are taken, so subtract 2. A /30 has 2 usable addresses, enough for a link between two routers. /31 and /32 are special cases.'
    },
    {
      heading: 'Your turn: find the block',
      activity: {
        type: 'match',
        prompt: 'Each address is /26. Match it with its network address.',
        pairs: [
          ['192.168.1.10', '192.168.1.0'],
          ['192.168.1.70', '192.168.1.64'],
          ['192.168.1.130', '192.168.1.128'],
          ['192.168.1.200', '192.168.1.192']
        ],
        done: 'Blocks of 64 start at 0, 64, 128 and 192.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'How many /26 subnets fit in one /24?',
      options: ['4', '2', '64'],
      answer: 0,
      why: 'Two bits are borrowed, and 2 × 2 = 4.'
    },
    {
      prompt: 'How many usable addresses does a /27 have?',
      options: ['32', '30', '27'],
      answer: 1,
      why: 'Five device bits give 32 addresses, less 2.'
    },
    {
      prompt: 'What is the network address for 192.168.1.100/26?',
      options: ['192.168.1.0', '192.168.1.96', '192.168.1.64'],
      answer: 2,
      why: 'Blocks of 64 start at 0, 64, 128 and 192. The number 100 is in the 64 block.'
    },
    {
      prompt: 'Which is the smallest of these subnets that fits 50 devices?',
      options: ['/27', '/26', '/25'],
      answer: 1,
      why: 'A /27 holds 30, which is too few. A /26 holds 62.'
    }
  ],
  recap: [
    'Borrowing one bit doubles the subnets and halves their size.',
    'Block size is 256 minus the last mask number.',
    'Usable addresses are the block size minus 2.'
  ],
  tryIt: { page: 'questions', item: { level: 'c' }, label: 'Practise splitting subnets' }
};

export const ipv6 = {
  id: 'ipv6',
  title: 'IPv6 basics',
  summary: 'The newer, much longer address.',
  hook: 'There are about 4.3 billion IPv4 addresses, and far more devices than that will ever fit. Now what?',
  cards: [
    {
      heading: 'Room to grow',
      text: '[[ipv6|IPv6]] addresses are 128 bits long instead of 32. That is so many that every device can have its own public address. Many mobile networks already use it.'
    },
    {
      heading: 'What it looks like',
      text: 'An address is eight groups of four hexadecimal digits, separated by colons. Hexadecimal counts 0 to 9, then a to f.',
      picture: {
        type: 'parts',
        label: 'A long IPv6 address written as 2001:0db8, then six groups of zeros or small numbers, ending 0001',
        parts: [
          {
            value: '2001:0db8',
            note: 'start',
            tone: 'net'
          },
          {
            value: '…',
            note: 'six groups',
            tone: 'net'
          },
          {
            value: '0001',
            note: 'end',
            tone: 'host'
          }
        ]
      }
    },
    {
      heading: 'Making it shorter',
      text: 'Drop the leading zeros in each group. Then one run of all-zero groups may become ::, but only once, or nobody could tell how many zeros each stood for.',
      picture: {
        type: 'steps',
        label: 'Shortening an address',
        steps: [
          '2001:0db8:0000:0000:0000:0000:0000:0001',
          'Drop leading zeros: 2001:db8:0:0:0:0:0:1',
          'Swap the zero run for ::  to get 2001:db8::1'
        ]
      }
    },
    {
      heading: 'Special addresses',
      text: 'Every IPv6 interface gives itself a link-local address for talking on its own link. There is no broadcast: messages go to groups instead. A normal network is a /64.',
      picture: {
        type: 'rows',
        label: 'Addresses to recognise',
        rows: [
          {
            key: '::1',
            value: 'This device itself'
          },
          {
            key: 'fe80::/10',
            value: 'Local link only'
          },
          {
            key: '2000::/3',
            value: 'Public internet'
          },
          {
            key: 'ff00::/8',
            value: 'Groups (multicast)'
          }
        ]
      }
    },
    {
      heading: 'Living together',
      text: 'IPv4 and IPv6 cannot talk to each other directly. Most devices run both at once, called dual stack, and use whichever the other end offers.'
    },
    {
      heading: 'Your turn: name the address',
      activity: {
        type: 'match',
        prompt: 'Match each address with its meaning.',
        pairs: [
          ['::1', 'This device itself'],
          ['fe80::1c2a', 'Local link only'],
          ['2001:db8::5', 'Reserved for examples'],
          ['ff02::1', 'A group of devices']
        ],
        done: 'The first characters tell you what kind of address it is.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'How long is an IPv6 address?',
      options: ['64 bits', '128 bits', '48 bits'],
      answer: 1,
      why: 'IPv4 is 32 bits, a MAC address is 48, IPv6 is 128.'
    },
    {
      prompt: 'Which is a correct short form of 2001:0db8:0000:0000:0000:0000:0000:0001?',
      options: ['2001:db8::1', '2001:db8:1', '21:db8::1'],
      answer: 0,
      why: 'Only leading zeros go, and :: stands for the zero groups.'
    },
    {
      prompt: 'Why may :: be used only once in an address?',
      options: [
        'It takes too much processing',
        'Routers only read one colon pair',
        'The number of zero groups would be unclear'
      ],
      answer: 2,
      why: 'With two, there is no way to know how to share out the zeros.'
    },
    {
      prompt: 'An address starts fe80. Where can it be used?',
      options: ['Anywhere on the internet', 'Only on the local link', 'Only inside one program'],
      answer: 1,
      why: 'fe80 addresses are link-local.'
    }
  ],
  recap: [
    'IPv6 addresses are 128 bits, written in hexadecimal.',
    'Drop leading zeros, and use :: once.',
    'fe80 is local link; dual stack runs both versions.'
  ],
  tryIt: {
    page: 'binary',
    label: 'Practise number bases'
  }
};
