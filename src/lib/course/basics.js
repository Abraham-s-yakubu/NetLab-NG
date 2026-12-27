/** Unit 1: what networks are made of and how data moves. */

export const networks = {
  id: 'networks',
  title: 'What is a network?',
  summary: 'Devices, routers and the internet.',
  hook: 'You tap Send on a photo, and seconds later your friend in another city sees it. What just happened?',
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
    },
    {
      heading: 'Your turn: home or away?',
      activity: {
        type: 'sort',
        prompt: 'Does the data stay on your own network, or go out to the internet?',
        groups: ['Stays home', 'Goes out'],
        items: [
          ['Printing to the printer in your house', 0],
          ['Checking exam results on the board’s website', 1],
          ['Opening your own router’s settings page', 0],
          ['Emailing a friend in Ghana', 1],
          ['Copying a file to the laptop beside you over your Wi-Fi', 0],
          ['Watching a video on a video site', 1]
        ],
        done: 'Only traffic for somewhere else needs the internet.'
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
  hook: 'Look behind the box with the blinking lights. What is it really doing?',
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
      heading: 'The old way: the hub',
      text: 'A [[hub]] looks like a switch but copies everything it hears to every other port. Everyone shares the same capacity and can see each other’s data, so switches have replaced it.'
    },
    {
      heading: 'Joining networks: router and modem',
      text: 'A [[router]] passes data between different networks. A [[modem]] turns the signal on your provider’s line, whether cable, fibre or mobile, into network data. On a fibre line this box is often called an ONT.',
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
    },
    {
      heading: 'Your turn: who does what?',
      activity: {
        type: 'match',
        prompt: 'Match each device with its job.',
        pairs: [
          ['Hub', 'Repeats to every other port'],
          ['Switch', 'Sends only where needed'],
          ['Router', 'Joins networks'],
          ['Access point', 'Lets Wi-Fi devices in'],
          ['Modem', 'Talks to the provider’s line']
        ],
        done: 'You now know the five boxes people ask about most.'
      }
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
    },
    {
      prompt: 'How is a hub different from a switch?',
      options: [
        'A hub copies data to every other port',
        'A hub joins two different networks',
        'A hub only works over Wi-Fi'
      ],
      answer: 0,
      why: 'A switch learns where to send; a hub just repeats.'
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
  summary: 'Packets, protocols and speed.',
  hook: 'Your video call freezes, then carries on. Where did the missing second go?',
  cards: [
    {
      heading: 'Cut into pieces',
      text: 'A photo is not sent in one lump. It is cut into many small [[packet|packets]]. Each one carries addresses and a piece of the data. For a photo, a lost piece is sent again without repeating the rest. A live video call does not wait: it usually skips the piece and carries on.',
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
      heading: 'Speed and delay',
      text: '[[bandwidth|Bandwidth]] is how much can be sent each second. [[latency|Latency]] is how long data takes to arrive. Speeds are in megabits: 8 bits make a byte, so 8 Mbps is at best 1 megabyte each second.'
    },
    {
      heading: 'Your turn: send a photo',
      activity: {
        type: 'order',
        prompt: 'Tap the steps in the order they happen.',
        items: [
          'You tap Send',
          'The photo is cut into numbered pieces',
          'The pieces cross the network',
          'The other phone puts them in order',
          'Your friend sees the photo'
        ],
        done: 'Cut up, sent, and rebuilt: that is packet switching.'
      }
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
      prompt: 'What does each packet carry so that it can arrive?',
      options: ['The whole photo', 'The Wi-Fi password', 'Addresses and a piece of the data'],
      answer: 2,
      why: 'The addresses say where it goes and where it came from.'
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
    'A protocol is a shared set of rules.',
    'Bandwidth is amount per second; latency is delay.'
  ],
  tryIt: { page: 'web', label: 'Watch a website load' }
};

export const networkTypes = {
  id: 'network-types',
  title: 'Types and shapes of networks',
  summary: 'LAN, WAN, and how devices are arranged.',
  hook: 'Your earbuds talk to your phone. A bank’s app talks to a branch 800 km away. Both are networks, so what is the difference?',
  cards: [
    {
      heading: 'Sorted by size',
      text: 'Networks are often named by how far they stretch. A [[pan|PAN]] is around one person, such as a phone and its earbuds. A [[lan]] covers a home, school lab or office.',
      picture: {
        type: 'rows',
        label: 'Network types by size',
        rows: [
          {
            key: 'PAN',
            value: 'Around one person'
          },
          {
            key: 'LAN',
            value: 'A home or building'
          },
          {
            key: 'MAN',
            value: 'A campus or a city'
          },
          {
            key: 'WAN',
            value: 'Across cities and countries'
          }
        ]
      }
    },
    {
      heading: 'Reaching far',
      text: 'A [[wan|WAN]] joins places that are far apart, often using lines rented from a provider. A company with offices in Lagos and Kano uses one. The internet is the biggest WAN of all.',
      picture: {
        type: 'chain',
        label: 'Two offices joined through a provider',
        nodes: [
          {
            icon: 'home',
            label: 'Lagos office'
          },
          {
            icon: 'tower',
            label: 'Provider'
          },
          {
            icon: 'home',
            label: 'Kano office'
          }
        ]
      }
    },
    {
      heading: 'Who serves whom',
      text: 'In a client-server network, a [[server]] holds things and clients ask for them, like a school results portal. In peer-to-peer, devices share directly with each other, like sending a file phone to phone.'
    },
    {
      heading: 'The shape: topology',
      text: 'How devices are joined is called the [[topology]]. Most LANs today are a star: everything connects to one central switch. A bad cable then cuts off only one device, but a dead switch stops them all.',
      picture: {
        type: 'rows',
        label: 'Common network shapes',
        rows: [
          {
            key: 'Star',
            value: 'All joined to a centre'
          },
          {
            key: 'Bus',
            value: 'All share one cable (old)'
          },
          {
            key: 'Ring',
            value: 'Each joined to two neighbours'
          },
          {
            key: 'Mesh',
            value: 'Many paths, so very tough'
          }
        ]
      }
    },
    {
      heading: 'Your turn: how big?',
      activity: {
        type: 'sort',
        prompt: 'Choose the type of network.',
        groups: ['PAN', 'LAN', 'WAN'],
        items: [
          ['A smartwatch paired with your phone', 0],
          ['Thirty computers in one school lab', 1],
          ['Bank branches in Lagos, Abuja and Kano', 2],
          ['Earbuds playing music from a phone', 0],
          ['A printer shared by one office floor', 1],
          ['The internet', 2]
        ],
        done: 'Size is about how far apart the devices are.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which network type connects offices in different cities?',
      options: ['A PAN', 'A LAN', 'A WAN'],
      answer: 2,
      why: 'WAN means wide area network.'
    },
    {
      prompt: 'In a star network, one device’s cable is cut. What happens?',
      options: [
        'Only that device is cut off',
        'The whole network stops',
        'Every other device slows to half speed'
      ],
      answer: 0,
      why: 'Each device has its own link to the centre.'
    },
    {
      prompt: 'Which shape gives the most spare paths if a link fails?',
      options: ['Bus', 'Mesh', 'Star'],
      answer: 1,
      why: 'A mesh has several routes between devices.'
    },
    {
      prompt: 'Your phone opens a results page held on an exam board’s computer. What is your phone?',
      options: ['The server', 'The client', 'A switch'],
      answer: 1,
      why: 'The client asks; the server holds and answers.'
    }
  ],
  recap: [
    'PAN, LAN, MAN and WAN describe how far a network reaches.',
    'Clients ask and servers answer; peers share directly.',
    'Most LANs are stars around a switch.'
  ],
  tryIt: {
    page: 'home',
    label: 'Explore a home network'
  }
};

export const cables = {
  id: 'cables',
  title: 'Cables, fibre and radio',
  summary: 'What actually carries the data.',
  hook: 'A video from another continent reaches your phone in under a second. What is it travelling through?',
  cards: [
    {
      heading: 'Three ways to carry bits',
      text: 'Data moves as electrical signals in copper, as light in glass, or as radio waves through the air. One journey often uses all three.',
      picture: {
        type: 'rows',
        label: 'The three carriers',
        rows: [
          {
            key: 'Copper',
            value: 'Electrical signals'
          },
          {
            key: 'Fibre',
            value: 'Pulses of light'
          },
          {
            key: 'Radio',
            value: 'Wi-Fi and mobile'
          }
        ]
      }
    },
    {
      heading: 'Copper: the Ethernet cable',
      text: 'The usual network cable holds four twisted pairs of wire and ends in an RJ45 plug. The twisting reduces interference. A run should be no longer than 100 metres. This wired system is called [[ethernet]].',
      picture: {
        type: 'rows',
        label: 'Common cable categories',
        rows: [
          {
            key: 'Cat5e',
            value: '1 Gbps'
          },
          {
            key: 'Cat6',
            value: '1 Gbps, or 10 Gbps on short runs'
          },
          {
            key: 'Cat6a',
            value: '10 Gbps up to 100 m'
          }
        ]
      }
    },
    {
      heading: 'Fibre: light in glass',
      text: '[[fibre|Fibre]] sends light down a very thin glass thread. It goes many kilometres and is not upset by electrical noise. Most traffic between continents crosses the sea floor this way.'
    },
    {
      heading: 'Power down the cable',
      text: 'Power over Ethernet (PoE) sends electricity along the network cable, so a ceiling access point or camera needs no power socket nearby. The switch or injector must support it.'
    },
    {
      heading: 'Your turn: which carrier?',
      activity: {
        type: 'sort',
        prompt: 'Choose what fits each one.',
        groups: ['Copper', 'Fibre', 'Radio'],
        items: [
          ['An RJ45 plug clicks into a laptop', 0],
          ['A cable under the Atlantic Ocean', 1],
          ['A phone browsing on a bus', 2],
          ['A link unaffected by nearby generators', 1],
          ['A camera powered by its network cable', 0],
          ['A laptop moving from room to room', 2]
        ],
        done: 'Each has its place: copper is cheap, fibre goes far, radio moves with you.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'What is the usual longest run for a copper Ethernet cable?',
      options: ['100 metres', '10 metres', '5 kilometres'],
      answer: 0,
      why: 'Beyond about 100 m the signal becomes unreliable.'
    },
    {
      prompt: 'Two buildings are 2 km apart. Which cable is the sensible choice?',
      options: ['Cat6 copper', 'Fibre', 'A longer USB cable'],
      answer: 1,
      why: 'Copper cannot reach that far; fibre can.'
    },
    {
      prompt: 'Why are the wires in an Ethernet cable twisted in pairs?',
      options: [
        'To make the cable stronger to pull',
        'To carry mains power safely',
        'To reduce interference'
      ],
      answer: 2,
      why: 'Twisting helps cancel noise.'
    },
    {
      prompt: 'What does PoE provide?',
      options: [
        'Faster Wi-Fi outdoors',
        'Power through the network cable',
        'A spare internet connection'
      ],
      answer: 1,
      why: 'One cable carries both data and power.'
    }
  ],
  recap: [
    'Data travels as electricity, light or radio.',
    'Copper Ethernet reaches about 100 metres.',
    'Fibre goes much further and ignores electrical noise.'
  ],
  tryIt: {
    page: 'cards',
    label: 'Open the reference cards'
  }
};

export const layers = {
  id: 'layers',
  title: 'The OSI and TCP/IP layers',
  summary: 'The map every technician uses.',
  hook: 'A technician says, “It is a layer 1 problem,” and unplugs a cable. What did they just tell you?',
  cards: [
    {
      heading: 'Jobs in layers',
      text: 'Networking is split into layers, each with one job. You can change one, say from cable to Wi-Fi, without changing the others. The [[osi|OSI model]] names seven of them.',
      picture: {
        type: 'rows',
        label: 'The seven OSI layers, top to bottom',
        rows: [
          {
            key: '7',
            value: 'Application'
          },
          {
            key: '6',
            value: 'Presentation'
          },
          {
            key: '5',
            value: 'Session'
          },
          {
            key: '4',
            value: 'Transport'
          },
          {
            key: '3',
            value: 'Network'
          },
          {
            key: '2',
            value: 'Data link'
          },
          {
            key: '1',
            value: 'Physical'
          }
        ]
      }
    },
    {
      heading: 'Layers 1 and 2: the local link',
      text: 'Layer 1, Physical, is cables, plugs and radio: raw [[bit|bits]]. Layer 2, Data link, moves a [[frame]] to a neighbour using MAC addresses. Switches work here.'
    },
    {
      heading: 'Layers 3 and 4: end to end',
      text: 'Layer 3, Network, moves a [[packet]] between networks using IP addresses. Routers work here. Layer 4, Transport, delivers to the right program using TCP or UDP.'
    },
    {
      heading: 'Layers 5 to 7: the app end',
      text: 'Session keeps a conversation going. Presentation handles the form of data, such as encoding and encryption. Application is the network service your app uses, such as HTTP or DNS.'
    },
    {
      heading: 'The four-layer version',
      text: 'The internet is really built on the simpler [[tcpip|TCP/IP model]]. It is the same idea with some layers merged.',
      picture: {
        type: 'rows',
        label: 'TCP/IP layers and the OSI layers they cover',
        rows: [
          {
            key: 'Application',
            value: 'OSI 5, 6 and 7'
          },
          {
            key: 'Transport',
            value: 'OSI 4'
          },
          {
            key: 'Internet',
            value: 'OSI 3'
          },
          {
            key: 'Link',
            value: 'OSI 1 and 2'
          }
        ]
      }
    },
    {
      heading: 'Wrapping the data',
      text: 'Going down the layers, each adds its own label, called a [[header]]. The receiver removes them in reverse order, like envelopes inside envelopes.',
      picture: {
        type: 'steps',
        label: 'How data is wrapped before sending',
        steps: [
          'Your message: data',
          'Transport adds ports: a segment',
          'Network adds IP addresses: a packet',
          'Data link adds MAC addresses: a frame',
          'Physical sends it as bits'
        ]
      }
    },
    {
      heading: 'Your turn: stack the layers',
      activity: {
        type: 'order',
        prompt: 'Tap the layers from 1 (bottom) to 7 (top).',
        items: [
          'Physical',
          'Data link',
          'Network',
          'Transport',
          'Session',
          'Presentation',
          'Application'
        ],
        done: 'From the bottom: Physical, Data link, Network, Transport, Session, Presentation, Application.'
      }
    },
    {
      heading: 'Your turn: who works where?',
      activity: {
        type: 'match',
        prompt: 'Match each thing with its layer.',
        pairs: [
          ['A network cable', 'Layer 1'],
          ['A switch', 'Layer 2'],
          ['A router', 'Layer 3'],
          ['TCP', 'Layer 4'],
          ['HTTP', 'Layer 7']
        ],
        done: 'These five cover most of what you will be asked.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'At which OSI layer does a router mainly work?',
      options: ['Layer 2', 'Layer 7', 'Layer 3'],
      answer: 2,
      why: 'Routers use IP addresses, which belong to layer 3.'
    },
    {
      prompt: 'A cable has been pulled out. Which layer has failed?',
      options: ['Layer 1', 'Layer 4', 'Layer 7'],
      answer: 0,
      why: 'Layer 1 is the physical link.'
    },
    {
      prompt: 'What is the name for data with MAC addresses added at layer 2?',
      options: ['A segment', 'A frame', 'A session'],
      answer: 1,
      why: 'Segment at layer 4, packet at layer 3, frame at layer 2.'
    },
    {
      prompt: 'Which TCP/IP layer is the same job as OSI layer 3?',
      options: ['Link', 'Application', 'Internet'],
      answer: 2,
      why: 'The Internet layer handles IP.'
    }
  ],
  recap: [
    'Seven OSI layers; four in the TCP/IP model.',
    'Switches are layer 2, routers layer 3, TCP and UDP layer 4.',
    'Each layer adds a header on the way down.'
  ],
  tryIt: {
    page: 'cards',
    label: 'See the layers in the cards'
  }
};
