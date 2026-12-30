# NetLab NG

**Learn networking from the start.** A free web app with short lessons, subnetting practice and fault-finding stories, for beginners and for anyone preparing for CCNA or Network+ style exams.

**[Open NetLab NG](https://netlab-ng.yakubu-s-abraham.workers.dev)**

No account. It works offline after the first visit, and is built to go easy on mobile data.

![The lesson list, a sorting game inside a lesson, and the 32 bits of an IP address in the subnet calculator](docs/screenshots.jpg)

## What's inside

| Section | What you can do |
| --- | --- |
| **Learn** | Take 19 lessons in order, explore a home network, follow what happens when you open a website, and find free courses and books |
| **Practice** | Answer generated subnetting questions, review what you got wrong, solve network faults, and play a binary game |
| **Tools** | Use the subnet calculator and the binary converter |
| **Cards** | Look up ports, protocol numbers, OSI and TCP/IP layers, and special address ranges |
| **Progress** | See your weak topics and next step, and back up your progress |

### The course

Five units that build on each other:

1. **Network basics:** what a network is, its shapes, devices, cables, packets and the layer models
2. **Addresses:** MAC and IP addresses, subnet masks, subnetting and IPv6
3. **Moving data:** routing, ports, TCP and UDP
4. **Everyday services:** DHCP, DNS, HTTP and HTTPS
5. **Safety and fault finding:** Wi-Fi, firewalls, common attacks and a troubleshooting method

Each lesson starts with an everyday situation, then has pictures, at least one tapping game, a few questions and a recap. Underlined words explain themselves when tapped. Lessons can be taken in any order, resume where you left them, and earn up to three stars.

### Practice

- **Level A:** network, broadcast and first host addresses, including `/31` and `/32`
- **Level B:** host counts, mask sizing and wildcard masks
- **Level C:** equal subnets and VLSM
- Every answer shows **worked steps**, not only the result.
- A wrong answer goes to **Review**, which brings it back after longer and longer gaps (five Leitner boxes).
- **Fix it** has four troubleshooting stories where every check explains why it helps or not.

### Subnet calculator

Network and broadcast addresses, host range, masks, class and scope. Type a prefix or use the slider, and tap any of the 32 bits to flip it.

## Your data

- Progress is saved only in your browser, on your device. There are no accounts.
- The app makes no requests to third parties. Fonts are served with the app.
- **Back up or move your progress** on the Progress page gives a code that restores it on another device.
- **Low-data** mode turns off animations and web fonts. Motion also respects your "reduce motion" setting.

## Run it yourself

You need Node.js 22 (the version the CI uses).

```bash
npm install
npm run dev
```

Before opening a pull request, run the same checks CI runs:

```bash
npm run validate          # security policy and manifest rules
npm test                  # unit tests, using Node's test runner
npm run build             # production build in dist/
npm audit --audit-level=high
```

## How it is built

React 18, Vite, Tailwind CSS and `lucide-react`, as a static site with no backend. It is an installable PWA with a hand-written service worker.

| Path | Holds |
| --- | --- |
| `src/components/` | Screens and shared interface parts |
| `src/lib/course/` | Lessons, one file per unit. `units.js` sets the order and `glossary.js` the word meanings |
| `src/lib/stories.js` | The "Fix it" stories |
| `src/lib/reference.js` | The reference cards |
| `src/lib/resources.js` | Links to free learning resources, the only source file allowed to hold web addresses |
| `public/sw.js` | The service worker |
| `tests/` | Tests |

Lesson ids are stored in learners' saved progress, so don't rename them.

## Deploy

The build output in `dist/` can be hosted on Cloudflare Workers static assets or Vercel.

```bash
npm run build
npx wrangler login
npx wrangler deploy
```

[`public/_headers`](public/_headers) and [`vercel.json`](vercel.json) set the same strict security headers (Content-Security-Policy without `unsafe-inline` or `unsafe-eval`, no framing, `nosniff`, referrer policy and HSTS). A test keeps the two files in step.

## Licence and disclaimer

[MIT](LICENSE). All lessons and practice questions are original.

NetLab NG is an independent educational project by **Yakubu Abraham**. It is not affiliated with, endorsed by or sponsored by Cisco Systems, Inc. or CompTIA, Inc.
