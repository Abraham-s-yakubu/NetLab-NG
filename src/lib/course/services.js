/** Unit 4: the services behind everyday use. */

export const dhcp = {
  id: 'dhcp',
  title: 'DHCP: getting an address',
  summary: 'How a device is set up when it joins.',
  hook: 'You join a friend’s Wi-Fi and it just works. Who filled in the settings?',
  cards: [
    {
      heading: 'Four things to know',
      text: 'To use a network a device needs an IP address, a subnet mask, a default gateway and a DNS server. [[dhcp]] hands out all four, so nobody types them.',
      picture: {
        type: 'rows',
        label: 'Typical settings from a home router',
        rows: [
          { key: 'IP address', value: '192.168.1.20' },
          { key: 'Subnet mask', value: '255.255.255.0' },
          { key: 'Gateway', value: '192.168.1.1' },
          { key: 'DNS server', value: '192.168.1.1' }
        ]
      }
    },
    {
      heading: 'Four messages',
      text: 'A new device has no address yet, so it starts by calling out to the whole local network.',
      picture: {
        type: 'steps',
        label: 'The DHCP exchange',
        steps: ['Discover: “Is there a DHCP server?”', 'Offer: “You may have this address.”', 'Request: “Yes, I would like it.”', 'Acknowledge: “It is yours for now.”']
      }
    },
    {
      heading: 'Borrowed, not owned',
      text: 'The address is lent for a set time, called a [[lease]]. The device asks to renew it while still connected. Printers and servers are often given a fixed or reserved address, so others can always find them.'
    },
    {
      heading: 'When it fails',
      text: 'With no answer, many computers give themselves an address starting 169.254. That reaches nothing beyond the local link. On Windows, ipconfig /all shows your address, its DHCP server and the lease.'
    },
    {
      heading: 'Your turn: join the network',
      activity: {
        type: 'order',
        prompt: 'Put the four DHCP messages in order.',
        items: ['Discover', 'Offer', 'Request', 'Acknowledge'],
        done: 'Many people remember it as DORA.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'Which DHCP message does a new device send first?',
      options: ['Request', 'Discover', 'Offer'],
      answer: 1,
      why: 'Discover, Offer, Request, Acknowledge.'
    },
    {
      prompt: 'What is a DHCP lease?',
      options: ['A monthly fee paid to the provider', 'A cable rented from the office', 'An address lent for a limited time'],
      answer: 2,
      why: 'When a lease ends without being renewed, the address can go to another device.'
    },
    {
      prompt: 'A laptop shows 169.254.8.3. What most likely happened?',
      options: ['No DHCP server answered it', 'Its DNS server is slow', 'The website it wants is down'],
      answer: 0,
      why: 'It made up its own address after getting no reply.'
    },
    {
      prompt: 'Which should have an address that does not change?',
      options: ['A visitor’s phone', 'The office printer', 'A borrowed laptop'],
      answer: 1,
      why: 'People need to find the printer at the same address every day.'
    }
  ],
  recap: [
    'DHCP gives an address, mask, gateway and DNS server.',
    'The steps are Discover, Offer, Request, Acknowledge.',
    'A 169.254 address means DHCP did not answer.'
  ],
  tryIt: { page: 'fix', item: { story: 'no-address' }, label: 'Fix a DHCP problem' }
};

export const dns = {
  id: 'dns',
  title: 'DNS: names to addresses',
  summary: 'How a name like example.com is found.',
  hook: 'You type a name, not a number. Who knows the number?',
  cards: [
    {
      heading: 'Names for people',
      text: 'People remember names; networks deliver to numbers. [[dns]] turns a name such as example.com into an IP address before anything else can happen.',
      picture: {
        type: 'chain',
        label: 'A phone asks a DNS server for the address of a name',
        nodes: [
          { icon: 'phone', label: 'example.com?' },
          { icon: 'server', label: 'DNS server' },
          { icon: 'globe', label: 'An IP address' }
        ]
      }
    },
    {
      heading: 'Asking step by step',
      text: 'Your device asks a [[resolver]], usually run by your provider or a public service. If the resolver does not know, it asks other servers, narrowing down.',
      picture: {
        type: 'steps',
        label: 'Looking up example.com',
        steps: ['Device asks the resolver', 'Resolver asks a root server: who handles .com?', 'It asks .com: who handles example.com?', 'It asks that server for the address', 'The answer comes back to you']
      }
    },
    {
      heading: 'Remembered answers',
      text: 'Answers are kept for a while in a [[cache]], so the next visit is quicker. Each answer says how long it may be kept, so a changed address can take time to reach everyone.'
    },
    {
      heading: 'Kinds of records',
      text: 'DNS stores more than one kind of answer. The command nslookup followed by a name shows what you get.',
      picture: {
        type: 'rows',
        label: 'Common DNS record types',
        rows: [
          { key: 'A', value: 'Name to IPv4 address' },
          { key: 'AAAA', value: 'Name to IPv6 address' },
          { key: 'CNAME', value: 'One name points to another' },
          { key: 'MX', value: 'Where to deliver email' }
        ]
      }
    },
    {
      heading: 'Your turn: chase the name',
      activity: {
        type: 'order',
        prompt: 'Your resolver does not know example.com. Put the steps in order.',
        items: [
          'Your device asks the resolver',
          'The resolver asks a root server',
          'It asks a .com server',
          'It asks the server for example.com',
          'The answer reaches your device'
        ],
        done: 'Each step gets closer to the server that really knows.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'What does DNS do?',
      options: ['Gives your device its own address', 'Turns names into IP addresses', 'Encrypts the pages you open'],
      answer: 1,
      why: 'DHCP gives your device its address; DNS looks up the addresses of names.'
    },
    {
      prompt: 'Which record holds a name’s IPv4 address?',
      options: ['An A record', 'An MX record', 'A CNAME record'],
      answer: 0,
      why: 'A is IPv4, AAAA is IPv6 and MX is for mail.'
    },
    {
      prompt: 'Why is a name often found faster the second time?',
      options: ['The website moves closer to you', 'Your data bundle grows', 'The answer was kept in a cache'],
      answer: 2,
      why: 'A saved answer avoids asking all the servers again.'
    },
    {
      prompt: 'Ping to 8.8.8.8 works, but no website name opens. What do you suspect?',
      options: ['DNS', 'The Wi-Fi password', 'A broken cable'],
      answer: 0,
      why: 'Data reaches the internet by number, so only looking up names is failing.'
    }
  ],
  recap: [
    'DNS turns names into addresses.',
    'A resolver does the searching and caches the answers.',
    'If numbers work but names do not, suspect DNS.'
  ],
  tryIt: { page: 'fix', item: { story: 'names-fail' }, label: 'Fix a DNS problem' }
};

export const web = {
  id: 'web',
  title: 'The web: HTTP and HTTPS',
  summary: 'Requests, replies and HTTPS.',
  hook: 'You see “404 not found”. Who is talking to you, and what do they mean?',
  cards: [
    {
      heading: 'Ask and answer',
      text: 'The web is a conversation. Your browser sends an [[http|HTTP]] request for a page, and the server sends a response.',
      picture: {
        type: 'chain',
        label: 'A browser sends a request and a server replies',
        nodes: [
          { icon: 'phone', label: 'Request' },
          { icon: 'server', label: 'Response' }
        ]
      }
    },
    {
      heading: 'Status codes',
      text: 'Each response starts with a number saying how it went.',
      picture: {
        type: 'rows',
        label: 'Common HTTP status codes',
        rows: [
          { key: '200', value: 'OK, here it is' },
          { key: '301', value: 'Moved to a new place' },
          { key: '403', value: 'You may not see this' },
          { key: '404', value: 'No such page' },
          { key: '500', value: 'The server had an error' }
        ]
      }
    },
    {
      heading: 'HTTPS adds protection',
      text: 'HTTPS is HTTP inside [[tls|TLS]] encryption. Others on the way cannot read or change what you send, and the server proves it really holds that name.'
    },
    {
      heading: 'What HTTPS does not promise',
      text: 'HTTPS means the connection is private, not that the site is honest: a cheat can have it too. Some browsers show a padlock for it, but Chrome no longer does. Always read the name in the address carefully.',
      picture: {
        type: 'parts',
        label: 'In a web address, https is how, example.com is which server, /results is which page',
        parts: [
          { value: 'https', note: 'how', tone: 'host' },
          { value: 'example.com', note: 'which server', tone: 'net' },
          { value: '/results', note: 'which page', tone: 'host' }
        ]
      }
    },
    {
      heading: 'Your turn: read the reply',
      activity: {
        type: 'match',
        prompt: 'Match each status code with its meaning.',
        pairs: [
          ['200', 'Here it is'],
          ['301', 'It has moved'],
          ['403', 'You are not allowed'],
          ['404', 'No such page'],
          ['500', 'The server broke']
        ],
        done: 'Codes starting 4 mean a problem with the request; 5 means the server.'
      }
    }
  ],
  quiz: [
    {
      prompt: 'What does status 404 mean?',
      options: ['Your internet is off', 'The server has no such page', 'The page loaded fine'],
      answer: 1,
      why: 'You did reach the server. It could not find what you asked for.'
    },
    {
      prompt: 'What does HTTPS add to HTTP?',
      options: ['Faster pages on slow lines', 'Free data for the visitor', 'Encryption and proof of the server’s name'],
      answer: 2,
      why: 'TLS protects the conversation and checks the name.'
    },
    {
      prompt: 'A site’s address starts with https. Is it certainly honest?',
      options: ['No, only the connection is protected', 'Yes, cheats cannot get HTTPS', 'Yes, if the page also looks professional'],
      answer: 0,
      why: 'A fake site can use HTTPS as well. Check the name.'
    },
    {
      prompt: 'Which code points to a fault on the server itself?',
      options: ['200', '500', '301'],
      answer: 1,
      why: 'Codes starting with 5 are server errors.'
    }
  ],
  recap: [
    'A browser sends requests; a server sends responses with status codes.',
    'HTTPS encrypts and checks the server’s name.',
    'HTTPS does not prove a site is honest.'
  ],
  tryIt: { page: 'web', label: 'Watch a website load' }
};
