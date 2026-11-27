import type { DataStore } from '@x10/shared/data';
import type { SeedContext } from '@x10/shared/runtime';

import type { Schema } from './model';
import { CONFIG } from './domain/config';
import { MS_PER_MIN } from './domain/rules';

const LOT_CATALOG = [
  { title: 'Roastery Cupping for Four', blurb: 'Private morning tasting with single-origin beans and take-home bags.', donorSub: 'demo-donor', donorName: 'Clara Vance', retailValue: 260, startPrice: 90, buyNow: 320 },
  { title: 'Ceramic Pour-Over Set', blurb: 'Hand-thrown stoneware carafe and two matching tumblers.', donorSub: null, donorName: 'Northside Kiln', retailValue: 180, startPrice: 60, buyNow: 220 },
  { title: 'Harbour Sunset Sail', blurb: 'Two-hour twilight charter for six guests with light catering.', donorSub: null, donorName: 'Alder Marine', retailValue: 720, startPrice: 240, buyNow: null },
  { title: 'Sourdough Masterclass', blurb: 'Hands-on weekend baking workshop with starter kit and banneton.', donorSub: null, donorName: 'Hearth & Grain', retailValue: 190, startPrice: 50, buyNow: 240 },
  { title: 'Framed Botanical Lithograph', blurb: 'Numbered winter flora print in brushed brass frame.', donorSub: null, donorName: 'Studio Wren', retailValue: 340, startPrice: 120, buyNow: 420 },
  { title: 'Executive Chef Dinner', blurb: 'Five-course seasonal tasting menu for two with wine pairing.', donorSub: null, donorName: 'Bistro Larch', retailValue: 480, startPrice: 160, buyNow: 560 },
  { title: 'Merino Throw Blanket', blurb: 'Loom-woven oatmeal merino wool throw, generous sofa size.', donorSub: null, donorName: 'Loom & Pine', retailValue: 220, startPrice: 75, buyNow: 280 },
  { title: 'Acoustic Guitar Setup', blurb: 'Full luthier fret dress, intonation, and fresh phosphor bronze strings.', donorSub: null, donorName: 'Cedar Strings', retailValue: 160, startPrice: 45, buyNow: null },
  { title: 'Weekend Cabin Stay', blurb: 'Two nights in a timber A-frame overlooking the ridge.', donorSub: null, donorName: 'Ridgeway Retreats', retailValue: 890, startPrice: 300, buyNow: null },
  { title: 'Artisan Chocolate Hamper', blurb: 'Twelve single-estate bars and spiced drinking chocolate.', donorSub: null, donorName: 'Cacao Works', retailValue: 140, startPrice: 40, buyNow: 180 },
  { title: 'Private Tennis Coaching', blurb: 'Three one-hour court sessions with club pro.', donorSub: null, donorName: 'Parkside Tennis', retailValue: 310, startPrice: 100, buyNow: null },
  { title: 'Brass Desk Lamp', blurb: 'Solid spun-brass reading lamp with warm dimmable LED.', donorSub: null, donorName: 'Foundry Light', retailValue: 290, startPrice: 95, buyNow: 360 },
  { title: 'Cheese & Cider Pairing', blurb: 'Guided evening flight for four at the cellar door.', donorSub: null, donorName: 'Orchard Cellars', retailValue: 240, startPrice: 80, buyNow: 300 },
  { title: 'Kayak Dawn Paddle', blurb: 'Guided sunrise sea-kayak tour for two with breakfast.', donorSub: null, donorName: 'Tideway Guides', retailValue: 210, startPrice: 70, buyNow: null },
  { title: 'Leather Weekender Bag', blurb: 'Full-grain vegetable-tanned duffle with brass hardware.', donorSub: null, donorName: 'Saddle & Stitch', retailValue: 520, startPrice: 180, buyNow: 600 },
  { title: 'Symphony Box Seats', blurb: 'Pair of dress-circle tickets for the winter gala concert.', donorSub: null, donorName: 'Civic Orchestra', retailValue: 440, startPrice: 150, buyNow: 520 },
  { title: 'Espresso Grinder', blurb: 'Flat-burr single-dose countertop grinder in matte black.', donorSub: null, donorName: 'Bean & Burr', retailValue: 460, startPrice: 160, buyNow: null },
  { title: 'Botanical Gin Distillation', blurb: 'Blend and bottle your own 700ml small-batch botanical spirit.', donorSub: null, donorName: 'Copper Still Co', retailValue: 270, startPrice: 90, buyNow: 330 },
  { title: 'Portrait Mini-Session', blurb: '45-minute outdoor family or team portrait shoot with 12 edits.', donorSub: null, donorName: 'Frame & Film', retailValue: 380, startPrice: 120, buyNow: null },
  { title: 'Cast Iron Dutch Oven', blurb: '5.5-quart enamelled cast iron pot in warm ochre.', donorSub: null, donorName: 'Hearthware', retailValue: 320, startPrice: 110, buyNow: 390 },
  { title: 'Stargazing Observatory Pass', blurb: 'Private telescope evening for four with astronomer guide.', donorSub: null, donorName: 'Summit Skies', retailValue: 250, startPrice: 80, buyNow: null },
  { title: 'Hand-Bound Sketchbook Set', blurb: 'Three cotton-rag lay-flat notebooks with walnut ink.', donorSub: null, donorName: 'Paper & Press', retailValue: 130, startPrice: 35, buyNow: 165 },
  { title: 'Sommelier Cellar Selection', blurb: 'Six-bottle curated case of cool-climate pinot and riesling.', donorSub: null, donorName: 'Valley Vintners', retailValue: 410, startPrice: 140, buyNow: null },
  { title: 'Pottery Wheel Taster', blurb: 'Two-hour wheel-throwing session for two, firing included.', donorSub: null, donorName: 'Clay & Wheel', retailValue: 195, startPrice: 65, buyNow: 240 },
] as const;

const BIDDERS = [
  { sub: 'demo-bidder', paddle: 101 },
  { sub: 'demo-donor', paddle: 102 },
  { sub: 'bidder-3', paddle: 103 },
  { sub: 'bidder-4', paddle: 104 },
  { sub: 'bidder-5', paddle: 105 },
  { sub: 'bidder-6', paddle: 106 },
  { sub: 'bidder-7', paddle: 107 },
  { sub: 'bidder-8', paddle: 108 },
  { sub: 'bidder-9', paddle: 109 },
  { sub: 'bidder-10', paddle: 110 },
  { sub: 'bidder-11', paddle: 111 },
  { sub: 'bidder-12', paddle: 112 },
  { sub: 'bidder-13', paddle: 113 },
  { sub: 'bidder-14', paddle: 114 },
  { sub: 'bidder-15', paddle: 115 },
  { sub: 'bidder-16', paddle: 116 },
] as const;

export async function seed(store: DataStore<Schema>, ctx: SeedContext): Promise<void> {
  const nowMs = ctx.now.getTime();
  const auctionClosesAt = new Date(nowMs + 180 * MS_PER_MIN).toISOString();

  const auction = await store.repo('Auction').create({
    name: 'Winter Charity Salon Auction',
    charity: 'Harbour Youth Learning Trust',
    closesAt: auctionClosesAt,
    softCloseMin: CONFIG.softCloseMin,
    extendMin: CONFIG.extendMin,
    maxExtendMin: CONFIG.maxExtendMin,
    matchCap: CONFIG.defaultMatchCap,
    matchRatio: CONFIG.defaultMatchRatio,
    organiserSub: 'demo-admin',
    status: 'open',
  });

  const lotsRepo = store.repo('Lot');
  const bidsRepo = store.repo('Bid');

  const createdLots: Array<{ id: string; startPrice: number; buyNow: number | null }> = [];
  for (let i = 0; i < LOT_CATALOG.length; i++) {
    const item = LOT_CATALOG[i];
    // Lots 1 & 2 are inside the soft-close window (originally closing 1 min from now / 2 min ago, extended once!)
    const lotClosesAt =
      i === 1 || i === 2
        ? new Date(nowMs + 2 * MS_PER_MIN).toISOString()
        : auctionClosesAt;

    const created = await lotsRepo.create({
      auctionId: auction.id,
      organiserSub: 'demo-admin',
      title: item.title,
      blurb: item.blurb,
      donorSub: item.donorSub,
      donorName: item.donorName,
      retailValue: item.retailValue,
      startPrice: item.startPrice,
      buyNow: item.buyNow,
      closesAt: lotClosesAt,
      seed: 1000 + i * 73,
    });
    createdLots.push({ id: created.id, startPrice: item.startPrice, buyNow: item.buyNow });
  }

  const minsAgo = (m: number) => new Date(nowMs - m * MS_PER_MIN).toISOString();

  // Lot 0: donor-bidder block attempt in the log (demo-donor tries to bid on their own donated lot)
  await bidsRepo.create({
    lotId: createdLots[0].id,
    auctionId: auction.id,
    bidderSub: 'demo-donor',
    paddle: 102,
    amount: 120,
    placedAt: minsAgo(45),
  });
  await bidsRepo.create({
    lotId: createdLots[0].id,
    auctionId: auction.id,
    bidderSub: 'demo-bidder',
    paddle: 101,
    amount: 100,
    placedAt: minsAgo(35),
  });
  await bidsRepo.create({
    lotId: createdLots[0].id,
    auctionId: auction.id,
    bidderSub: 'bidder-3',
    paddle: 103,
    amount: 120,
    placedAt: minsAgo(12),
  });

  // Lots 1 & 2: inside soft close and already extended once!
  for (const idx of [1, 2]) {
    const lot = createdLots[idx];
    const base = lot.startPrice;
    await bidsRepo.create({
      lotId: lot.id,
      auctionId: auction.id,
      bidderSub: 'demo-bidder',
      paddle: 101,
      amount: base,
      placedAt: minsAgo(25),
    });
    await bidsRepo.create({
      lotId: lot.id,
      auctionId: auction.id,
      bidderSub: BIDDERS[idx + 3].sub,
      paddle: BIDDERS[idx + 3].paddle,
      amount: base + 25,
      placedAt: minsAgo(8),
    });
    // Placed inside the 5-min soft close window -> triggers extension!
    await bidsRepo.create({
      lotId: lot.id,
      auctionId: auction.id,
      bidderSub: BIDDERS[idx + 5].sub,
      paddle: BIDDERS[idx + 5].paddle,
      amount: base + 50,
      placedAt: minsAgo(1),
    });
  }

  // Lot 3: Buy-now sale!
  await bidsRepo.create({
    lotId: createdLots[3].id,
    auctionId: auction.id,
    bidderSub: 'bidder-4',
    paddle: 104,
    amount: createdLots[3].buyNow!,
    placedAt: minsAgo(30),
  });

  // Lots 4..20: ~70 bids across 17 active lots (Lots 21, 22, 23 have NO bids!)
  for (let i = 4; i <= 20; i++) {
    const lot = createdLots[i];
    let price = lot.startPrice;
    const bidCount = i % 3 === 0 ? 5 : i % 2 === 0 ? 4 : 3;
    for (let b = 0; b < bidCount; b++) {
      const bidder = BIDDERS[(i + b * 3) % BIDDERS.length];
      // Make demo-bidder winning on several lots (i === 4, 8, 12)
      const isDemoWin = (i === 4 || i === 8 || i === 12) && b === bidCount - 1;
      const chosen = isDemoWin ? BIDDERS[0] : bidder;
      await bidsRepo.create({
        lotId: lot.id,
        auctionId: auction.id,
        bidderSub: chosen.sub,
        paddle: chosen.paddle,
        amount: price,
        placedAt: minsAgo(Math.max(2, 60 - b * 14 - (i % 5))),
      });
      price += price < 50 ? 5 : price < 200 ? 10 : 25;
    }
  }
}
