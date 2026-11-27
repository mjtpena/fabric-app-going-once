/**
 * App configuration. No React imports here: tools/seed-fabric.mjs loads this file in Node to export seed rows.
 */
import type { Persona } from '@x10/shared/identity';
import type { AppConfig } from '@x10/shared/runtime';

import { defs, type Schema } from './model';
import { seed } from './seed';

export const personas: Persona[] = [
  { sub: 'demo-admin', name: 'Eleanor Wright', email: 'eleanor@example.com', isAdmin: true, role: 'Organiser' },
  { sub: 'demo-bidder', name: 'Marcus Chen', email: 'marcus@example.com', isAdmin: false, role: 'Bidder' },
  { sub: 'demo-donor', name: 'Clara Vance', email: 'clara@example.com', isAdmin: false, role: 'Donor' },
];

export const config: AppConfig<Schema> = {
  appId: 'going-once',
  title: 'Going Once',
  tagline: 'Fair charity silent auction with soft close & transparent match',
  accent: 'gold',
  logoPaths: [
    'M14.5 4.5 19.5 9.5 17 12 12 7 14.5 4.5Z',
    'M13.2 8.2 5.5 15.9a1.5 1.5 0 0 0 2.1 2.1l7.7-7.7',
    'M4 20h16',
  ],
  defs,
  personas,
  seed,
  nav: [
    { to: '/', label: 'Salon wall', end: true },
    { to: '/paddle', label: 'Paddle' },
    { to: '/catalogue', label: 'Catalogue' },
    { to: '/book', label: "Auctioneer's book" },
    { to: '/hammer', label: 'Hammer log' },
    { to: '/receipts', label: 'Receipts' },
    { to: '/about', label: 'About' },
  ],
};
