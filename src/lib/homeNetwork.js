/**
 * Data for the home network explorer: four parts, the links between them, and
 * one request and reply hop by hop. Public addresses come from ranges reserved
 * for documentation.
 */

export const PHONE_IP = '192.168.1.20';
export const ROUTER_INSIDE_IP = '192.168.1.1';
export const ROUTER_OUTSIDE_IP = '198.51.100.7';
export const WEBSITE_IP = '203.0.113.10';

/** In the order they are connected. */
export const PARTS = [
  {
    id: 'phone',
    label: 'Phone',
    name: 'Your phone',
    address: `${PHONE_IP} (private)`,
    does: 'The device you are using. It sends the request and shows the page that comes back.',
    fails: 'Wi-Fi is off, or the phone joined a different network.'
  },
  {
    id: 'router',
    label: 'Router',
    name: 'Home router',
    address: `${ROUTER_INSIDE_IP} at home, ${ROUTER_OUTSIDE_IP} outside`,
    does: 'Joins your devices into one network and gives them addresses (DHCP). It is their way out, called the default gateway.',
    fails: 'If it is off or stuck, nothing at home reaches the internet. Restarting it often helps.'
  },
  {
    id: 'provider',
    label: 'Provider',
    name: 'Internet provider',
    address: `Gives your router ${ROUTER_OUTSIDE_IP}`,
    does: 'The company you pay for internet. It carries data between your home and everyone else.',
    fails: 'An outage or a finished data plan. Wi-Fi still shows connected, but no site opens.'
  },
  {
    id: 'website',
    label: 'Website',
    name: 'Web server',
    address: `${WEBSITE_IP} (public)`,
    does: 'A computer that waits for requests and sends back pages.',
    fails: 'If it is down, that one site fails while others still work.'
  }
];

/** LINKS[i] joins PARTS[i] and PARTS[i + 1]. */
export const LINKS = ['Wi-Fi', 'Line', 'Internet'];

export const HOPS = [
  {
    from: 'phone',
    to: 'router',
    source: PHONE_IP,
    destination: WEBSITE_IP,
    title: 'The phone hands it to the router',
    text: 'The website is not on your home network, so the phone sends the request to its default gateway over Wi-Fi.'
  },
  {
    from: 'router',
    to: 'provider',
    source: ROUTER_OUTSIDE_IP,
    destination: WEBSITE_IP,
    title: 'The router changes the sender',
    text: 'It swaps the private address for its public one and notes who asked. This is NAT.'
  },
  {
    from: 'provider',
    to: 'website',
    source: ROUTER_OUTSIDE_IP,
    destination: WEBSITE_IP,
    title: 'Across the internet',
    text: 'The provider passes the request from router to router until it reaches the web server.'
  },
  {
    from: 'website',
    to: 'provider',
    source: WEBSITE_IP,
    destination: ROUTER_OUTSIDE_IP,
    title: 'The server replies',
    text: 'It answers the address it saw, which is your router, not your phone.'
  },
  {
    from: 'provider',
    to: 'router',
    source: WEBSITE_IP,
    destination: ROUTER_OUTSIDE_IP,
    title: 'Back to your home',
    text: 'The provider delivers the reply to your router.'
  },
  {
    from: 'router',
    to: 'phone',
    source: WEBSITE_IP,
    destination: PHONE_IP,
    title: 'The router finds who asked',
    text: 'It swaps your private address back in and sends the reply over Wi-Fi. The page appears.'
  }
];

const position = (id) => PARTS.findIndex((part) => part.id === id);

/** Which link a hop uses, and whether it moves towards the website. */
export function hopRoute({ from, to }) {
  const start = position(from);
  const end = position(to);
  return { link: Math.min(start, end), outbound: end > start };
}
