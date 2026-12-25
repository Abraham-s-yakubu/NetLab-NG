/** Unit 1: what networks are made of and how data moves. */

export const networks = {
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
  recap: [
    'A network is two or more devices that can send each other data.',
    'At home, the router links your devices and connects them to your provider.',
    'The internet is many networks joined together.'
  ],
  tryIt: { page: 'home', label: 'Explore a home network' }
};

export const devices = {
  id: 'devices',
  title: 'The devices in a network',
  summary: 'Switches, access points, routers and modems.',
  cards: [
    {
      heading: 'Users and carriers',
      text: 'Phones, laptops and servers are where data starts and ends. They are called [[host|hosts]]. Other devices exist only to carry data between them.',
      picture: {
        type: 'chain',
        label: 'A laptop reaches a server through a switch',
        nodes: [
          { icon: 'laptop', label: 'Laptop' },
          { icon: 'switch', label: 'Switch' },
          { icon: 'server', label: 'Server' }
        ]
      }
    },
    {
      heading: 'Joining devices: switch and access point',
      text: 'A [[switch]] joins devices by cable and sends data only where it needs to go. An [[ap|access point]] lets devices join the same local network by Wi-Fi.',
      picture: {
        type: 'chain',
        label: 'A printer on a cable to a switch, and a phone on Wi-Fi to an access point',
        nodes: [
          { icon: 'printer', label: 'Printer' },
          { icon: 'switch', label: 'Switch' },
          { icon: 'wifi', label: 'Access point' },
          { icon: 'phone', label: 'Phone' }
        ]
      }
    },
    {
      heading: 'Joining networks: router and modem',
      text: 'A [[router]] passes data between different networks. A [[modem]] turns the signal on your provider’s line, whether cable, fibre or mobile, into network data.',
      picture: {
        type: 'rows',
        label: 'What each device does',
        rows: [
          { key: 'Switch', value: 'Joins wired devices' },
          { key: 'Access point', value: 'Joins Wi-Fi devices' },
          { key: 'Router', value: 'Joins networks' },
          { key: 'Modem', value: 'Talks to the provider’s line' }
        ]
      }
    },
    {
      heading: 'One box, many jobs',
      text: 'The home box called a router is usually a router, a switch and an access point together, sometimes with a modem too. Look at the back: ports marked LAN are the switch. One marked WAN or Internet faces your provider.'
    }
  ],
  quiz: [
    {
      prompt: 'An office needs to join eight desktop computers by cable. Which device does this?',
      options: ['A switch', 'A modem', 'An access point'],
      answer: 0,
      why: 'A switch joins wired devices in one local network.'
    },
    {
      prompt: 'Which device passes data between two different networks?',
      options: ['A switch', 'A router', 'A network cable'],
      answer: 1,
      why: 'Switches work inside one network. Routers join networks.'
    },
    {
      prompt: 'Your phone joins the office network without a cable. What does it connect to?',
      options: ['A modem port', 'A switch port', 'An access point'],
      answer: 2,
      why: 'An access point is the Wi-Fi way into the local network.'
    },
    {
      prompt: 'Which of these is a host?',
      options: ['A switch', 'A printer', 'An access point'],
      answer: 1,
      why: 'A printer is a place data goes to. The others only carry it.'
    }
  ],
  recap: [
    'Hosts send and receive data. Network devices carry it.',
    'Switches and access points make one local network; routers join networks.',
    'A home router box usually does several of these jobs.'
  ],
  tryIt: { page: 'home', label: 'Explore a home network' }
};

export const packets = {
  id: 'packets',
  title: 'How data travels',
  summary: 'Packets, protocols and layers.',
  cards: [
    {
      heading: 'Cut into pieces',
      text: 'A photo is not sent in one lump. It is cut into many small [[packet|packets]]. Each one carries addresses and a piece of the data. A lost piece can be sent again without repeating the rest.',
      picture: {
        type: 'steps',
        label: 'How a photo crosses a network',
        steps: ['A photo on your phone', 'Cut into numbered packets', 'Each packet crosses the network', 'Put back together at the other end']
      }
    },
    {
      heading: 'Agreed rules',
      text: 'Devices from different makers understand each other because they follow the same [[protocol|protocols]]. IP handles addresses, TCP makes delivery reliable, and HTTP asks for web pages.'
    },
    {
      heading: 'Jobs in layers',
      text: 'Networking is split into layers, each with one job. This is the four-layer TCP/IP model. You can change one layer, say from cable to Wi-Fi, without changing the others.',
      picture: {
        type: 'rows',
        label: 'The four layers of the TCP/IP model',
        rows: [
          { key: 'Application', value: 'What the app says: HTTP, DNS' },
          { key: 'Transport', value: 'Program to program: TCP, UDP' },
          { key: 'Internet', value: 'Network to network: IP' },
          { key: 'Link', value: 'The next hop: Wi-Fi, Ethernet' }
        ]
      }
    },
    {
      heading: 'Numbers you will hear',
      text: 'Technicians also use the seven-layer OSI model and call layers by number. “Layer 2 switch” and “layer 3 router” come from it.',
      picture: {
        type: 'rows',
        label: 'The OSI layers you will meet most often',
        rows: [
          { key: 'Layer 1', value: 'Cables and radio signals' },
          { key: 'Layer 2', value: 'Switches and MAC addresses' },
          { key: 'Layer 3', value: 'Routers and IP addresses' },
          { key: 'Layer 4', value: 'TCP and UDP' },
          { key: 'Layer 7', value: 'Applications, such as the web' }
        ]
      }
    },
    {
      heading: 'Wrapping the data',
      text: 'On the way down the layers, each adds its own label, called a [[header]]. The receiver removes them in reverse order, like opening one envelope inside another.',
      picture: {
        type: 'steps',
        label: 'Headers added before sending',
        steps: ['Your message', 'TCP adds port numbers', 'IP adds IP addresses', 'Wi-Fi or Ethernet adds MAC addresses', 'Sent as signals']
      }
    },
    {
      heading: 'Speed and delay',
      text: '[[bandwidth|Bandwidth]] is how much can be sent each second. [[latency|Latency]] is how long data takes to arrive. Speeds are in megabits: 8 bits make a byte, so 8 Mbps is at best 1 megabyte each second.'
    }
  ],
  quiz: [
    {
      prompt: 'Why is data cut into packets?',
      options: [
        'So a lost piece can be resent and many users can share the line',
        'So that nobody else is able to read any of the data',
        'So that the data becomes smaller and uses less of a bundle'
      ],
      answer: 0,
      why: 'Packets let traffic share a link and be repaired piece by piece. They do not hide or shrink it.'
    },
    {
      prompt: 'What is a protocol?',
      options: ['A kind of cable', 'An agreed set of rules for communicating', 'A company that sells internet'],
      answer: 1,
      why: 'Both ends follow the same rules, so they understand each other.'
    },
    {
      prompt: 'In the OSI model, at which layer does a router mainly work?',
      options: ['Layer 2', 'Layer 7', 'Layer 3'],
      answer: 2,
      why: 'Routers decide where to send data using IP addresses, which belong to layer 3.'
    },
    {
      prompt: 'On a 16 Mbps link, at most how many megabytes arrive each second?',
      options: ['16', '2', '128'],
      answer: 1,
      why: '16 megabits divided by 8 bits in a byte is 2 megabytes.'
    }
  ],
  recap: [
    'Data travels in packets that carry their own addresses.',
    'Protocols are shared rules, arranged in layers.',
    'Bandwidth is amount per second; latency is delay.'
  ],
  tryIt: { page: 'web', label: 'Watch a website load' }
};
