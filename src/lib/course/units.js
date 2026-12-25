/** The course in teaching order. Each unit builds on the ones before it. */
import { cables, devices, layers, networkTypes, networks, packets } from './basics.js';
import { ipAddresses, ipv6, macAddresses, subnetMasks, subnetting } from './addresses.js';
import { ports, routing } from './moving.js';
import { dhcp, dns, web } from './services.js';
import { faultFinding, security, wifi } from './safety.js';

export const UNITS = [
  {
    id: 'basics',
    title: 'Network basics',
    goal: 'What a network is, what it is built from, and how data moves.',
    lessons: [networks, networkTypes, devices, cables, packets, layers]
  },
  {
    id: 'addresses',
    title: 'Addresses',
    goal: 'How data finds the right device, and how networks are divided.',
    lessons: [macAddresses, ipAddresses, subnetMasks, subnetting, ipv6]
  },
  {
    id: 'moving',
    title: 'Moving data',
    goal: 'Crossing between networks and reaching the right program.',
    lessons: [routing, ports]
  },
  {
    id: 'services',
    title: 'Everyday services',
    goal: 'What happens when a device joins and you open a site.',
    lessons: [dhcp, dns, web]
  },
  {
    id: 'safety',
    title: 'Safety and fault finding',
    goal: 'Protect a network, and repair one in a sensible order.',
    lessons: [wifi, security, faultFinding]
  }
];
