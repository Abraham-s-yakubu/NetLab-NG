# NetLab NG

A free, offline-capable interactive networking trainer built for students preparing for CCNA / Network+ style exams and for beginners.

## Milestone 1: IPv4 Subnetting Toolkit

- **IPv4 CIDR Calculator**: Computes network address, broadcast address, first/last usable host, subnet mask, wildcard mask, usable host count, class, and scope (RFC 1918, loopback, APIPA, CGNAT). Handles `/31` (RFC 3021), `/32`, `/0`, and non-boundary host addresses.
- **Interactive 32-Bit Visual Strip**: Color-coded network vs. host bits grouped by octet; tap any bit to flip it and recalculate live.
- **Binary / Decimal Converter**: Interactive 8-bit octet bit-weight board (`128..1`) and full 32-bit IPv4 dotted-binary converter.
## Milestone 2: 3-Level Practice Generator

- **Level A (Network / Broadcast / First Host)**: Non-boundary host addresses plus `/31` (RFC 3021) and `/32` edge cases.
- **Level B (Hosts / Mask Sizing / Wildcard)**: Calculate usable host counts, smallest subnet mask for N hosts (accepts `/prefix` or dotted-decimal), and wildcard masks.
- **Level C (Equal Subnets & VLSM)**: Split CIDR blocks into equal-sized subnets and solve multi-site VLSM allocations (largest-first sorting with original Nigerian office/branch scenarios).
- **Worked Steps**: Every answer shows a numbered step-by-step walkthrough and generated subnet/VLSM table, never just the final value.

## Milestone 3: What happens when you open a website

- A ten-step walkthrough of DNS lookup, the TCP three-way handshake, the TLS 1.3 handshake and the HTTP request and response.
- Each step has a plain-language explanation and a "what can go wrong here" note.
- An animated packet shows who sends what. Animation is off in Low-data mode and under `prefers-reduced-motion`.
- It is deliberately simplified (no routers on the path, TCP rather than HTTP/3), and says so on screen.

## Milestone 4: Reference cards

- Common ports, IP protocol numbers, OSI and TCP/IP layers, and private and special address ranges.
- Search by word or number. Typing a full IPv4 address shows which special range holds it.
- Bundled with the app, so it works offline.

## Milestone 5: Spaced-repetition review

- A question answered wrong in Practice is saved to Review, in five Leitner boxes.
- Box 1 is due at once; boxes 2 to 5 wait 1, 3, 7 and 14 days. A right answer from box 5 removes the card.
- Only the level, random seed, box and due date are saved, in `localStorage` on the device.

## Milestone 6: Playful feedback

- A stamp and confetti on correct answers, with a bigger burst for streaks, and a short buzz on phones that vibrate.
- A gentle shake on wrong answers, and small transitions between screens.
- **Make the number**, a binary game under Practice.
- All motion and buzzing is off in Low-data mode and under `prefers-reduced-motion`. No animation library, and no inline styles.

## The course

The **Learn** section opens first, with 19 lessons in five units that build on each other:

1. **Network basics**: what a network is, network types and shapes, devices, cables, packets, the OSI and TCP/IP layers.
2. **Addresses**: MAC addresses, IP addresses, subnet masks, subnetting, IPv6.
3. **Moving data**: routing; ports, TCP and UDP.
4. **Everyday services**: DHCP, DNS, HTTP and HTTPS.
5. **Safety and fault finding**: Wi-Fi, firewalls and common attacks, a troubleshooting method.

- Each lesson opens with an everyday situation, then has short pages with pictures, at least one game, some questions and a recap. A wrong choice can be tried again.
- Games are all tapping: put steps in order, match pairs, or sort things into groups.
- Stars: 1 for finishing, 2 for playing every game with at most two slips, 3 for no slips. The best result is kept.
- Underlined words explain themselves when tapped.
- Any lesson can be opened in any order. Inside one, a menu jumps to another lesson and the progress bar jumps to a page or question.
- A lesson left half way resumes there. A lesson counts as done once all its questions are answered.
- Lessons live in `src/lib/course/`, one file per unit; `units.js` sets the order and `glossary.js` holds the word meanings. Lesson ids are used in saved progress, so do not rename them.

## Free resources

**Learn → Resources** links to free courses, practice sites, books and the official CCNA topic lists. They live in `src/lib/resources.js`, the one file allowed to hold web addresses; the app itself never requests them. Check the links now and then.

## Home network explorer

- Tap the phone, router, provider or web server to see what it does and how it can fail.
- Watch a request and reply hop by hop, with the from and to addresses changing at the router (NAT).

## Fix the network

- Four troubleshooting stories under **Practice → Fix it**: no sites over Wi-Fi, one site down, DNS failing, and no address from DHCP.
- Every check the learner can choose says why it helps or not, and a picture shows which parts are cleared.
- Stories live in `src/lib/stories.js`. Solved ones are saved on the device and included in the backup code.

## Progress and backup

- No accounts. Finished lessons, places in lessons and the review list are saved in `localStorage` on the device.
- **Progress** suggests one next step: finish a half-done lesson, then due reviews, the next lesson, the weakest topic, an unsolved problem.
- Topics are scored on the first try of up to 10 recent questions. Under 70% of at least 3 is marked "Needs practice".
- **Back up or move your progress** on that page gives a code and restores from one. Restoring adds to what is there and removes nothing.

## Navigation

A bottom bar with five sections: **Learn** (lessons, home network, websites, resources), **Practice** (quiz, review, fix it, game), **Tools** (subnet calculator, binary converter), **Cards** and **Progress**. The page is kept in the address, so the back button works (it also closes an open lesson) and a reload stays put.

## Offline PWA & Low-Data Mode

Installable PWA with a hand-written service worker (`public/sw.js`) that saves every screen on the first visit (the build adds the file list) and copies unchanged files across on an update, self-hosted `@fontsource` fonts, zero third-party runtime requests, and a **Low-data** toggle that turns off animations and web fonts.

## Tech Stack

- React 18 + Vite + Tailwind CSS + `lucide-react`
- Self-hosted fonts (`@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`)
- Node.js built-in test runner (`node --test`)

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run validate
npm test
npm run build
npm audit --audit-level=high
```

## Deployment (Vercel & Cloudflare Workers Static Assets)

Both [`vercel.json`](vercel.json) and [`public/_headers`](public/_headers) configure identical strict security headers:
- `Content-Security-Policy` with no `unsafe-inline` or `unsafe-eval`, and `frame-ancestors 'none'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

`tests/headers.test.js` verifies both files stay in sync.

### Deploy to Cloudflare

[`wrangler.jsonc`](wrangler.jsonc) serves `dist/` as Workers static assets, including `_headers`.

```bash
npm run build
npx wrangler login
npx wrangler deploy
```

## Disclaimer & License

All examples and practice questions in NetLab NG are original. NetLab NG is an independent educational project by **Yakubu Abraham** and is **not affiliated with, endorsed by, or sponsored by Cisco Systems, Inc. or CompTIA, Inc.**

Licensed under the [MIT License](LICENSE).
