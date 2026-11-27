import { describe, expect, it } from 'vitest';

import type { Auction, Bid, Lot } from '../model';
import {
  closeTimeAfter,
  computeEmployerMatch,
  minimumIncrement,
  MS_PER_MIN,
  nextValidBidAmount,
  replayLot,
} from './rules';

const BASE_CLOSE = '2026-12-12T17:00:00.000Z';
const AUCTION: Auction = {
  id: 'a1',
  name: 'Winter Charity Salon',
  charity: 'Harbour Youth Trust',
  closesAt: BASE_CLOSE,
  softCloseMin: 5,
  extendMin: 5,
  maxExtendMin: 60,
  matchCap: 500,
  matchRatio: 1.0,
  organiserSub: 'org-1',
  status: 'open',
};

const LOT: Lot = {
  id: 'l1',
  auctionId: 'a1',
  organiserSub: 'org-1',
  title: 'Espresso Tasting',
  blurb: 'Private roast session',
  donorSub: 'donor-1',
  donorName: 'Clara',
  retailValue: 400,
  startPrice: 100,
  buyNow: 600,
  closesAt: BASE_CLOSE,
  seed: 42,
};

function minsBeforeClose(mins: number): string {
  return new Date(Date.parse(BASE_CLOSE) - mins * MS_PER_MIN).toISOString();
}

describe('Going Once pure rules', () => {
  it('AC1: standing price 240 produces next valid bid 265 and covers all increment tiers', () => {
    expect(minimumIncrement(25)).toBe(5);
    expect(minimumIncrement(120)).toBe(10);
    expect(minimumIncrement(240)).toBe(25);
    expect(minimumIncrement(750)).toBe(50);
    expect(minimumIncrement(1200)).toBe(100);
    expect(nextValidBidAmount(100, 240)).toBe(265);
    expect(nextValidBidAmount(100, null)).toBe(100);
  });

  it('AC2: bid with 3 minutes left moves closesAt to 5 minutes after the bid and stops at maxExtendMin cap', () => {
    const bidAt = minsBeforeClose(3); // 16:57:00
    const bids: Bid[] = [
      { id: 'b1', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 101, amount: 120, placedAt: bidAt },
    ];
    const extended = closeTimeAfter(LOT, bids, AUCTION, bidAt);
    expect(Date.parse(extended)).toBe(Date.parse(bidAt) + 5 * MS_PER_MIN); // 17:02:00

    // Repeated late bids cap at BASE_CLOSE + 60 min (18:00:00)
    const marathonBids: Bid[] = [];
    let t = Date.parse(BASE_CLOSE) - 2 * MS_PER_MIN;
    let amount = 100;
    for (let i = 0; i < 20; i++) {
      amount += 50;
      marathonBids.push({
        id: `mb-${String(i).padStart(2, '0')}`,
        lotId: 'l1',
        auctionId: 'a1',
        bidderSub: i % 2 === 0 ? 'u1' : 'u2',
        paddle: i % 2 === 0 ? 101 : 102,
        amount,
        placedAt: new Date(t).toISOString(),
      });
      t += 4 * MS_PER_MIN;
    }
    const capped = closeTimeAfter(
      { ...LOT, buyNow: null },
      marathonBids,
      AUCTION,
      new Date(t).toISOString(),
    );
    expect(Date.parse(capped)).toBe(Date.parse(BASE_CLOSE) + 60 * MS_PER_MIN);
  });

  it('AC3: donor and organiser cannot bid; nobody can outbid themselves', () => {
    const bids: Bid[] = [
      { id: 'b1', lotId: 'l1', auctionId: 'a1', bidderSub: 'donor-1', paddle: 101, amount: 150, placedAt: minsBeforeClose(30) },
      { id: 'b2', lotId: 'l1', auctionId: 'a1', bidderSub: 'org-1', paddle: 102, amount: 160, placedAt: minsBeforeClose(25) },
      { id: 'b3', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 103, amount: 150, placedAt: minsBeforeClose(20) },
      { id: 'b4', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 103, amount: 200, placedAt: minsBeforeClose(15) },
    ];
    const replay = replayLot(LOT, bids, AUCTION, minsBeforeClose(10));
    expect(replay.entries[0].status).toBe('void');
    expect(replay.entries[0].voidReason).toMatch(/donor/i);
    expect(replay.entries[1].status).toBe('void');
    expect(replay.entries[1].voidReason).toMatch(/organiser/i);
    expect(replay.entries[2].status).toBe('accepted');
    expect(replay.entries[3].status).toBe('void');
    expect(replay.entries[3].voidReason).toMatch(/outbid yourself/i);
    expect(replay.standingBid?.id).toBe('b3');
  });

  it('AC4: replaying two near-simultaneous bids voids the later-placed one when not above standing price', () => {
    const bids: Bid[] = [
      { id: 'b1', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 101, amount: 240, placedAt: '2026-12-12T16:40:00.100Z' },
      { id: 'b2', lotId: 'l1', auctionId: 'a1', bidderSub: 'u2', paddle: 102, amount: 240, placedAt: '2026-12-12T16:40:00.250Z' },
    ];
    const replay = replayLot(LOT, bids, AUCTION, minsBeforeClose(10));
    expect(replay.entries[0].status).toBe('accepted');
    expect(replay.entries[1].status).toBe('void');
    expect(replay.entries[1].voidReason).toMatch(/outbid at placement/i);
    expect(replay.standingBid?.id).toBe('b1');
  });

  it('Rule 3: meeting buyNow closes the lot immediately', () => {
    const bids: Bid[] = [
      { id: 'b1', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 101, amount: 600, placedAt: minsBeforeClose(40) },
      { id: 'b2', lotId: 'l1', auctionId: 'a1', bidderSub: 'u2', paddle: 102, amount: 700, placedAt: minsBeforeClose(35) },
    ];
    const replay = replayLot(LOT, bids, AUCTION, minsBeforeClose(30));
    expect(replay.closedByBuyNow).toBe(true);
    expect(replay.isClosed).toBe(true);
    expect(replay.entries[1].status).toBe('void');
  });

  it('AC5: employer match equals sum of min(cap, ratio * winnings) per winner', () => {
    const lot2: Lot = { ...LOT, id: 'l2', title: 'Lot 2', buyNow: null };
    const lot3: Lot = { ...LOT, id: 'l3', title: 'Lot 3', buyNow: null };
    const r1 = replayLot(
      LOT,
      [{ id: 'b1', lotId: 'l1', auctionId: 'a1', bidderSub: 'u1', paddle: 101, amount: 350, placedAt: minsBeforeClose(20) }],
      AUCTION,
      minsBeforeClose(10),
    );
    const r2 = replayLot(
      lot2,
      [{ id: 'b2', lotId: 'l2', auctionId: 'a1', bidderSub: 'u1', paddle: 101, amount: 300, placedAt: minsBeforeClose(20) }],
      AUCTION,
      minsBeforeClose(10),
    );
    const r3 = replayLot(
      lot3,
      [{ id: 'b3', lotId: 'l3', auctionId: 'a1', bidderSub: 'u2', paddle: 102, amount: 200, placedAt: minsBeforeClose(20) }],
      AUCTION,
      minsBeforeClose(10),
    );

    // u1 won 650 -> matched min(500, 650) = 500; u2 won 200 -> matched min(500, 200) = 200
    const match = computeEmployerMatch([r1, r2, r3], 500, 1.0);
    expect(match.hammerTotal).toBe(850);
    expect(match.matchedTotal).toBe(700);
    expect(match.totalRaised).toBe(1550);
  });
});
