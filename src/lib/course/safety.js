/** Unit 5: keeping a network safe and finding faults. */

export const wifi = {
  id: 'wifi',
  title: 'Wi-Fi and keeping it safe',
  summary: 'Signal, speed and locking the door.',
  hook: 'Full signal in the parlour, nothing in the bedroom. Why?',
  cards: [
    {
      heading: 'A network in the air',
      text: 'Wi-Fi carries data by radio. The network name you see is the [[ssid|SSID]]. The 2.4 GHz band reaches further; 5 GHz is usually faster but passes through walls less well.',
      picture: {
        type: 'rows',
        label: 'The two most common Wi-Fi bands',
        rows: [
          { key: '2.4 GHz', value: 'Longer reach, more crowded' },
          { key: '5 GHz', value: 'Faster, shorter reach' }
        ]
      }
    },
    {
      heading: 'Why it gets slow',
      text: 'Distance, thick walls, metal and neighbours’ networks all weaken Wi-Fi. Microwave ovens can disturb 2.4 GHz. Put the router high, central and in the open.'
    },
    {
      heading: 'Lock it properly',
      text: 'Choose [[wpa|WPA3]], or WPA2 if a device is older. Never leave a network open or use WEP. Use a long Wi-Fi password, change the router’s own admin password, keep it updated and turn WPS off.'
    },
    {
      heading: 'Public Wi-Fi',
      text: 'On shared Wi-Fi, others may see traffic that is not encrypted, and someone can set up a fake network with a familiar name. Check you are on the right network and that sites use HTTPS.'
    },
    {
      heading: 'Your turn: safe or risky?',
      activity: {
        type: 'sort',
        prompt: 'Judge each choice.',
        groups: ['Safe', 'Risky'],
        items: [
          ['Using WPA3', 0],
          ['Leaving the network open', 1],
          ['Changing the router’s admin password', 0],
          ['Using WEP', 1],
          ['Leaving WPS on', 1],
          ['Installing router updates', 0]
        ],
        done: 'Small settings make a big difference.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which band usually reaches further through a house?',
      options: ['2.4 GHz', '5 GHz', 'Both reach the same'],
      answer: 0,
      why: 'Lower frequencies pass through walls better.'
    },
    {
      prompt: 'Which security setting should you choose on a new router?',
      options: ['Open, so it is easy to join', 'WPA3, or WPA2 for older devices', 'WEP, because it is well known'],
      answer: 1,
      why: 'WEP can be broken quickly and an open network has no lock at all.'
    },
    {
      prompt: 'What is an SSID?',
      options: ['The Wi-Fi password', 'The router’s IP address', 'The name of the Wi-Fi network'],
      answer: 2,
      why: 'It is the name your phone lists when it searches.'
    },
    {
      prompt: 'Where is the best place for a home router?',
      options: ['Inside a metal cupboard', 'High, central and in the open', 'On the floor in a far corner'],
      answer: 1,
      why: 'Fewer walls and objects in the way mean a stronger signal.'
    }
  ],
  recap: [
    '2.4 GHz reaches further; 5 GHz is usually faster.',
    'Use WPA3 or WPA2 and change the default passwords.',
    'Be careful on public Wi-Fi.'
  ],
  tryIt: { page: 'home', label: 'Explore a home network' }
};

export const security = {
  id: 'security',
  title: 'Firewalls and common attacks',
  summary: 'Protecting devices and yourself.',
  hook: 'A text says your account will close today. Is it real?',
  cards: [
    {
      heading: 'The gatekeeper',
      text: 'A [[firewall]] allows or blocks traffic by rules. A home router usually stops strangers on the internet starting a connection to your devices, while letting your requests and their replies through.',
      picture: {
        type: 'chain',
        label: 'A firewall between the internet and a laptop',
        nodes: [
          { icon: 'globe', label: 'Internet' },
          { icon: 'shield', label: 'Firewall' },
          { icon: 'laptop', label: 'Your device' }
        ]
      }
    },
    {
      heading: 'Tricking people',
      text: '[[phishing|Phishing]] is a fake message or page made to steal passwords or money. Warning signs: hurry, threats, prizes, and an address that is slightly wrong. Go to the site yourself instead of tapping the link.'
    },
    {
      heading: 'Strong sign-ins',
      text: 'Use a different long password for each account, kept in a password manager. Turn on two-step verification, so a stolen password is not enough. Never share a one-time code with anyone.'
    },
    {
      heading: 'What a VPN does',
      text: 'A [[vpn|VPN]] builds an encrypted tunnel to a VPN server, so people nearby cannot read your traffic. It does not make you anonymous, and it cannot stop you typing a password into a fake page.'
    },
    {
      heading: 'Your turn: spot the trick',
      activity: {
        type: 'sort',
        prompt: 'Is each one a likely scam, or normal?',
        groups: ['Scam', 'Normal'],
        items: [
          ['“Account closes in 1 hour! Tap this link”', 0],
          ['A friend beside you sends the photo you asked for', 1],
          ['“You won ₦500,000. Send your PIN to claim”', 0],
          ['A caller asks for the code just texted to you', 0],
          ['Your bank app shows the transfer you just made', 1],
          ['A login page whose address is misspelt', 0]
        ],
        done: 'Hurry, prizes and requests for codes are warning signs.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'What does a firewall do?',
      options: ['Makes the internet faster', 'Allows or blocks traffic by rules', 'Gives devices their addresses'],
      answer: 1,
      why: 'It is a filter between networks or around one device.'
    },
    {
      prompt: 'A text says your account closes today unless you tap a link. What should you do?',
      options: ['Tap quickly before it closes', 'Reply with your password', 'Open the official app or site yourself'],
      answer: 2,
      why: 'Hurry and threats are classic signs of phishing.'
    },
    {
      prompt: 'Why turn on two-step verification?',
      options: ['A stolen password alone is then not enough', 'You can then use one password everywhere', 'You then never need to update devices'],
      answer: 0,
      why: 'The second step is something the thief does not have.'
    },
    {
      prompt: 'What can a VPN not do?',
      options: ['Encrypt traffic to the VPN server', 'Stop you entering a password on a fake page', 'Hide your traffic from others on café Wi-Fi'],
      answer: 1,
      why: 'A VPN protects the road, not your choice of destination.'
    }
  ],
  recap: [
    'Firewalls filter traffic by rules.',
    'Check the address before typing a password.',
    'Unique passwords and two-step verification limit the damage.'
  ],
  tryIt: { page: 'home', label: 'See where the router sits' }
};

export const faultFinding = {
  id: 'fault-finding',
  title: 'Finding faults step by step',
  summary: 'A method that works on most problems.',
  hook: '“The internet is down!” Before touching anything, what do you ask?',
  cards: [
    {
      heading: 'Ask first',
      text: 'Find out what exactly fails, for whom, and since when. One device or everyone? One site or all of them? The answers rule out most causes before you touch anything.'
    },
    {
      heading: 'Work outwards',
      text: 'Test from your own device towards the far end. The first step that fails shows where to look.',
      picture: {
        type: 'steps',
        label: 'The order of checks',
        steps: ['Is it connected? Cable or Wi-Fi on', 'Does it have a good IP address?', 'Can it reach the gateway?', 'Can it reach an internet address?', 'Do names resolve?']
      }
    },
    {
      heading: 'Your tools',
      text: 'These commands work on Windows. Linux and macOS have ping, nslookup and traceroute too. Some networks block ping, so no reply is a clue rather than proof.',
      picture: {
        type: 'rows',
        label: 'Troubleshooting commands',
        rows: [
          { key: 'ipconfig', value: 'Shows your address and gateway' },
          { key: 'ping', value: 'Tests whether an address answers' },
          { key: 'tracert', value: 'Lists the routers on the way' },
          { key: 'nslookup', value: 'Looks up a name in DNS' }
        ]
      }
    },
    {
      heading: 'Change one thing',
      text: 'Make one change, then test again. If you change several at once you will not know what fixed it, or what broke something else. Write down what you did.'
    },
    {
      heading: 'Your turn: check in order',
      activity: {
        type: 'order',
        prompt: 'Work outwards from your own device.',
        items: [
          'Check the cable or Wi-Fi is on',
          'Check the device has a good IP address',
          'Ping the gateway',
          'Ping an internet address',
          'Look up a name'
        ],
        done: 'The first step that fails points to the fault.'
      }
    },
    {
      heading: 'Your turn: pick the tool',
      activity: {
        type: 'match',
        prompt: 'Match each command with its use.',
        pairs: [
          ['ipconfig', 'Show my address'],
          ['ping', 'Is it answering?'],
          ['tracert', 'Which routers on the way?'],
          ['nslookup', 'What address has this name?']
        ],
        done: 'Four commands solve a surprising amount.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'A laptop has a 169.254 address. Which check has failed?',
      options: ['Does it have a good IP address?', 'Do names resolve?', 'Is the website up?'],
      answer: 0,
      why: 'It never got an address from the network, so later steps cannot work.'
    },
    {
      prompt: 'You can ping the gateway but nothing on the internet. Where do you look next?',
      options: ['The laptop’s own network card', 'The router’s link to the provider', 'The browser’s saved history'],
      answer: 1,
      why: 'The local network works as far as the router, so look beyond it.'
    },
    {
      prompt: 'Which command looks up a name in DNS?',
      options: ['tracert', 'ipconfig', 'nslookup'],
      answer: 2,
      why: 'nslookup asks a DNS server about a name.'
    },
    {
      prompt: 'Why change only one thing at a time?',
      options: ['So you know which change had the effect', 'So the router does not overheat', 'So the data bundle lasts longer'],
      answer: 0,
      why: 'Otherwise the cause stays a guess.'
    }
  ],
  recap: [
    'Ask who and what is affected before touching anything.',
    'Check from your device outwards.',
    'Change one thing, then test.'
  ],
  tryIt: { page: 'fix', label: 'Fix a broken network' }
};
