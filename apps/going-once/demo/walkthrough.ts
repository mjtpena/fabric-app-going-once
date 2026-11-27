import type { DemoScript } from '@x10/shared/demo';

export const script: DemoScript = {
  title: 'Going Once',
  scenes: [
    {
      name: 'The salon wall',
      path: '/',
      say: [
        'A charity silent auction should feel like a warm gallery opening, not a 16:59 keyboard ambush.',
        'Going Once hangs all twenty-four lots salon-style on a warm plaster wall with brass rails.',
        'Each framed painting is generated deterministically from the lot seed, with a brass plaque showing the standing price.',
        'Picture lights glow above lots with recent bidding heat, dashed gold rims mark soft-close extensions, and unbid lots stay dim.',
        'Along the bottom, the brass match rail separates hammer winnings from the employer match in real time.',
      ],
    },
    {
      name: 'Lenses and Today focus',
      path: '/',
      say: [
        'Switching to the Time to close lens shows which lots are inside the soft-close window.',
        'The Today panel surfaces lots you are winning, lots you were outbid on, and lots closing within thirty minutes.',
      ],
      actions: [
        { type: 'click', role: 'radio', name: 'Time to close' },
        { type: 'click', role: 'button', name: /closing within 30m/ },
      ],
    },
    {
      name: 'Accessible list view',
      path: '/',
      say: [
        'Toggling to the List view displays every lot with its exact next valid bid and the same employer match total.',
      ],
      actions: [
        { type: 'click', role: 'radio', name: 'List' },
        { type: 'click', role: 'radio', name: 'Salon' },
      ],
    },
    {
      name: 'Hammer log & conflict audit',
      path: '/hammer',
      say: [
        'Every bid is append-only and replayed deterministically in the Hammer log.',
        'Donor conflict attempts, organiser bids, and ties that were outbid at placement are recorded as void with a clear reason.',
      ],
    },
    {
      name: 'Paddle bidding',
      path: '/paddle',
      say: [
        'On the Paddle screen, the next valid increment is prefilled for one-tap bidding, and donors are blocked from bidding on their own donations.',
      ],
    },
  ],
};
