import { PermissionError, RuleError, type DataStore } from '@x10/shared/data';
import type { Person } from '@x10/shared/identity';

import type { Auction, Bid, Lot, Schema, Settlement } from '../model';
import { computeAuctionSnapshot, replayLot, type AuctionSnapshot } from './rules';

export interface AuctionBundle {
  auction: Auction | null;
  lots: Lot[];
  bids: Bid[];
  settlements: Settlement[];
  snapshot: AuctionSnapshot | null;
  nowIso: string;
}

export async function loadAuctionBundle(
  store: DataStore<Schema>,
  nowIso: string = new Date().toISOString(),
): Promise<AuctionBundle> {
  const [auctions, lots, bids, settlements] = await Promise.all([
    store.repo('Auction').list(),
    store.repo('Lot').list(),
    store.repo('Bid').list(),
    store.repo('Settlement').list(),
  ]);

  const auction = auctions[0] ?? null;
  const snapshot = auction
    ? computeAuctionSnapshot(auction, lots, bids, settlements, nowIso)
    : null;

  return { auction, lots, bids, settlements, snapshot, nowIso };
}

export function paddleForPerson(sub: string): number {
  let h = 100;
  for (let i = 0; i < sub.length; i++) {
    h = (h * 31 + sub.charCodeAt(i)) % 899;
  }
  return 100 + h;
}

export async function placeBid(
  store: DataStore<Schema>,
  me: Person,
  auction: Auction,
  lot: Lot,
  amount: number,
  nowIso: string = new Date().toISOString(),
): Promise<Bid> {
  if (me.sub === auction.organiserSub || me.sub === lot.organiserSub) {
    throw new RuleError('Organisers cannot bid on auction lots (conflict of interest).');
  }
  if (lot.donorSub && me.sub === lot.donorSub) {
    throw new RuleError('Donors cannot bid on their own donated lot (conflict of interest).');
  }

  const allBids = await store.repo('Bid').list();
  const replay = replayLot(lot, allBids, auction, nowIso);

  if (replay.isClosed) {
    throw new RuleError('This lot is already closed.');
  }
  if (replay.standingBid && replay.standingBid.bidderSub === me.sub) {
    throw new RuleError('You already hold the standing bid on this lot and cannot outbid yourself.');
  }
  if (!Number.isFinite(amount) || amount < replay.nextValidBid) {
    throw new RuleError(`Minimum next valid bid is $${replay.nextValidBid}.`);
  }

  return store.repo('Bid').create({
    lotId: lot.id,
    auctionId: auction.id,
    bidderSub: me.sub,
    paddle: paddleForPerson(me.sub),
    amount,
    placedAt: nowIso,
  });
}

export async function markSettlementPaid(
  store: DataStore<Schema>,
  me: Person,
  auction: Auction,
  lot: Lot,
  winnerSub: string,
  hammer: number,
  matched: number,
  existing?: Settlement,
): Promise<Settlement> {
  if (!me.isAdmin && me.sub !== auction.organiserSub) {
    throw new PermissionError('Only the auction organiser can record settlement payments.');
  }
  const nowIso = new Date().toISOString();
  if (existing) {
    return store.repo('Settlement').update(existing.id, {
      paid: !existing.paid,
      paidAt: !existing.paid ? nowIso : null,
    });
  }
  return store.repo('Settlement').create({
    lotId: lot.id,
    auctionId: auction.id,
    organiserSub: auction.organiserSub,
    winnerSub,
    hammer,
    paid: true,
    paidAt: nowIso,
    matched,
  });
}
