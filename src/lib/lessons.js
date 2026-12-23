/**
 * Beginner lessons and the plain-language glossary behind tap-to-explain words.
 * In lesson text, [[key]] shows the glossary term and [[key|words]] shows other
 * words that explain the same term.
 */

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
  }
};

export const LESSONS = [
  {
    id: 'networks',
    title: 'What is a network?',
    summary: 'Devices, routers and the internet.',
    cards: [
      {
        heading: 'Devices that talk',
        text: 'A [[network]] is two or more [[device|devices]] connected so they can send data to each other. A laptop that prints over [[wifi]] is using a network.',
        picture: {
          type: 'chain',
          label: 'A laptop connected to a printer',
          nodes: [
            { icon: 'laptop', label: 'Laptop' },
            { icon: 'printer', label: 'Printer' }
          ]
        }
      },
      {
        heading: 'Your home network',
        text: 'The box at home that people call a [[router]] does two jobs. It links your devices to each other, by cable or Wi-Fi, to make a [[lan]]. It also passes data between your home and the outside world.',
        picture: {
          type: 'chain',
          label: 'A phone and a laptop both connected through a router',
          nodes: [
            { icon: 'phone', label: 'Phone' },
            { icon: 'router', label: 'Router' },
            { icon: 'laptop', label: 'Laptop' }
          ]
        }
      },
      {
        heading: 'The internet',
        text: 'The [[internet]] is a huge number of networks joined together. You reach it through an [[isp]], such as your mobile network or home broadband company. On mobile data there is no box at home: your phone connects straight to the mobile network.',
        picture: {
          type: 'chain',
          label: 'A home connects through an internet provider to websites',
          nodes: [
            { icon: 'home', label: 'Your home' },
            { icon: 'tower', label: 'Provider' },
            { icon: 'server', label: 'Websites' }
          ]
        }
      }
    ],
    quiz: [
      {
        prompt: 'Which of these is a network?',
        options: [
          'A phone with Wi-Fi, Bluetooth and mobile data all off',
          'A laptop and a printer talking over Wi-Fi',
          'A phone plugged into a wall charger'
        ],
        answer: 1,
        why: 'The laptop and printer send data to each other. A charger only sends power.'
      },
      {
        prompt: 'What does a router do?',
        options: [
          'Passes data from one network to another',
          'Charges the devices connected to it',
          'Keeps a copy of every website'
        ],
        answer: 0,
        why: 'At home, that means between your devices and your internet provider.'
      },
      {
        prompt: 'What is the internet?',
        options: [
          'One giant computer that everyone shares',
          'The Wi-Fi signal inside your house',
          'Many networks joined together'
        ],
        answer: 2,
        why: 'Wi-Fi is only a way of joining a network. You can have Wi-Fi with no internet.'
      }
    ],
    tryIt: { page: 'home', label: 'Explore a home network' }
  },
  {
    id: 'ip-addresses',
    title: 'IP addresses',
    summary: 'How data finds the right device.',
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
    tryIt: { page: 'game', label: 'Make numbers out of bits' }
  },
  {
    id: 'subnet-masks',
    title: 'Subnet masks',
    summary: 'Which part of an address names the network.',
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
    tryIt: { page: 'cidr', label: 'Try masks in the calculator' }
  }
];

/** Splits lesson text into plain strings and { key, text } terms. */
export function splitTerms(text) {
  return text
    .split(/(\[\[[^\]]+\]\])/)
    .filter(Boolean)
    .map((piece) => {
      const match = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/.exec(piece);
      if (!match) return piece;
      const [, key, words] = match;
      return { key, text: words ?? GLOSSARY[key]?.term ?? key };
    });
}

/**
 * Moves punctuation that follows a term into that term's `after`, so a line
 * never starts with a stray colon or full stop.
 */
export function joinPunctuation(pieces) {
  const joined = [];
  for (const piece of pieces) {
    const previous = joined.at(-1);
    if (typeof piece === 'string' && previous && typeof previous !== 'string') {
      const [after] = /^[.,:;!?]*/.exec(piece);
      joined[joined.length - 1] = { ...previous, after };
      if (piece.length > after.length) joined.push(piece.slice(after.length));
    } else {
      joined.push(piece);
    }
  }
  return joined;
}

/** Saved progress may be missing, edited or from an older version. */
export function cleanProgress(saved) {
  if (!Array.isArray(saved)) return [];
  return LESSONS.map((lesson) => lesson.id).filter((id) => saved.includes(id));
}

/** The first lesson not yet finished, or undefined when all are. */
export function nextLesson(done) {
  return LESSONS.find((lesson) => !done.includes(lesson.id));
}
