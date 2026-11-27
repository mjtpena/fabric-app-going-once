import type { Auction, Bid, Lot, Settlement } from '../model';
import { CONFIG } from './config';

export const MS_PER_MIN = 60_000;

/** Rule 1: Minimum increment for a given current price. */
export function minimumIncrement(currentPrice: number): number {
  for (const tier of CONFIG.incrementTiers) {
    if (currentPrice < tier.under) return tier.step;
  }
  return CONFIG.incrementAbove1000;
}

/** Rule 1: Next valid bid amount given startPrice and optional standingPrice. */
export function nextValidBidAmount(startPrice: number, standingPrice: number | null): number {
  if (standingPrice === null) return startPrice;
  return Math.max(startPrice, standingPrice + minimumIncrement(standingPrice));
}

export interface ReplayedBid {
  bid: Bid;
  status: 'accepted' | 'void';
  voidReason: string | null;
  extendedCloseTo: string | null;
  triggeredBuyNow: boolean;
}

export interface LotReplay {
  lot: Lot;
  entries: ReplayedBid[];
  standingBid: Bid | null;
  standingPrice: number | null;
  nextValidBid: number;
  effectiveClosesAt: string;
  extensionMinutesUsed: number;
  extensionCount: number;
  closedByBuyNow: boolean;
  isClosed: boolean;
  heatCount: number;
  uniqueBidders: number;
  priceToRetailRatio: number;
}

/**
 * Rule 2, 3 & 4: Pure deterministic replay of a lot's bids ordered by placedAt then id.
 * Computes standing bid, void bids, soft-close extensions (capped at maxExtendMin), and buy-now closure.
 */
export function replayLot(
  lot: Lot,
  bids: Bid[],
  auction: Pick<Auction, 'softCloseMin' | 'extendMin' | 'maxExtendMin' | 'organiserSub'>,
  nowIso: string,
): LotReplay {
  const sorted = [...bids]
    .filter((b) => b.lotId === lot.id)
    .sort((a, b) => a.placedAt.localeCompare(b.placedAt) || a.id.localeCompare(b.id));

  const baseCloseMs = Date.parse(lot.closesAt);
  const maxCloseMs = baseCloseMs + auction.maxExtendMin * MS_PER_MIN;
  let currentCloseMs = baseCloseMs;
  let extensionCount = 0;
  let standingBid: Bid | null = null;
  let closedByBuyNow = false;
  const entries: ReplayedBid[] = [];
  const validBidders = new Set<string>();

  for (const bid of sorted) {
    const placedMs = Date.parse(bid.placedAt);

    if (closedByBuyNow || placedMs > currentCloseMs) {
      entries.push({
        bid,
        status: 'void',
        voidReason: closedByBuyNow ? 'Lot already sold via Buy Now' : 'Placed after lot closed',
        extendedCloseTo: null,
        triggeredBuyNow: false,
      });
      continue;
    }

    if (bid.bidderSub === auction.organiserSub || bid.bidderSub === lot.organiserSub) {
      entries.push({
        bid,
        status: 'void',
        voidReason: 'Organiser conflict',
        extendedCloseTo: null,
        triggeredBuyNow: false,
      });
      continue;
    }

    if (lot.donorSub && bid.bidderSub === lot.donorSub) {
      entries.push({
        bid,
        status: 'void',
        voidReason: 'Donor conflict',
        extendedCloseTo: null,
        triggeredBuyNow: false,
      });
      continue;
    }

    if (standingBid && standingBid.bidderSub === bid.bidderSub) {
      entries.push({
        bid,
        status: 'void',
        voidReason: 'Cannot outbid yourself',
        extendedCloseTo: null,
        triggeredBuyNow: false,
      });
      continue;
    }

    const required = nextValidBidAmount(lot.startPrice, standingBid ? standingBid.amount : null);
    if (bid.amount < required) {
      entries.push({
        bid,
        status: 'void',
        voidReason: standingBid ? 'Outbid at placement' : `Below starting price ($${lot.startPrice})`,
        extendedCloseTo: null,
        triggeredBuyNow: false,
      });
      continue;
    }

    // Valid bid!
    standingBid = bid;
    validBidders.add(bid.bidderSub);

    let extendedCloseTo: string | null = null;
    let triggeredBuyNow = false;

    if (lot.buyNow !== null && bid.amount >= lot.buyNow) {
      closedByBuyNow = true;
      triggeredBuyNow = true;
      currentCloseMs = Math.min(currentCloseMs, placedMs);
    } else {
      const remainingMs = currentCloseMs - placedMs;
      if (remainingMs <= auction.softCloseMin * MS_PER_MIN && currentCloseMs < maxCloseMs) {
        const candidateMs = Math.min(maxCloseMs, placedMs + auction.extendMin * MS_PER_MIN);
        if (candidateMs > currentCloseMs) {
          currentCloseMs = candidateMs;
          extensionCount += 1;
          extendedCloseTo = new Date(currentCloseMs).toISOString();
        }
      }
    }

    entries.push({
      bid,
      status: 'accepted',
      voidReason: null,
      extendedCloseTo,
      triggeredBuyNow,
    });
  }

  const nowMs = Date.parse(nowIso);
  const heatCutoff = nowMs - CONFIG.heatWindowMin * MS_PER_MIN;
  const heatCount = entries.filter(
    (e) => e.status === 'accepted' && Date.parse(e.bid.placedAt) >= heatCutoff,
  ).length;

  const standingPrice = standingBid ? standingBid.amount : null;
  const extensionMinutesUsed = Math.max(0, Math.round((currentCloseMs - baseCloseMs) / MS_PER_MIN));
  const isClosed = closedByBuyNow || nowMs >= currentCloseMs;

  return {
    lot,
    entries,
    standingBid,
    standingPrice,
    nextValidBid: nextValidBidAmount(lot.startPrice, standingPrice),
    effectiveClosesAt: new Date(currentCloseMs).toISOString(),
    extensionMinutesUsed,
    extensionCount,
    closedByBuyNow,
    isClosed,
    heatCount,
    uniqueBidders: validBidders.size,
    priceToRetailRatio:
      lot.retailValue > 0 && standingPrice !== null ? standingPrice / lot.retailValue : 0,
  };
}

/** Rule 2: Pure helper returning the lot's effective closesAt after replaying bids. */
export function closeTimeAfter(
  lot: Lot,
  bids: Bid[],
  auction: Pick<Auction, 'softCloseMin' | 'extendMin' | 'maxExtendMin' | 'organiserSub'>,
  nowIso: string = lot.closesAt,
): string {
  return replayLot(lot, bids, auction, nowIso).effectiveClosesAt;
}

export interface WinnerMatchSummary {
  winnerSub: string;
  paddle: number;
  lotsWon: number;
  winnings: number;
  matched: number;
  capRemaining: number;
}

export interface MatchSummary {
  hammerTotal: number;
  matchedTotal: number;
  totalRaised: number;
  byWinner: WinnerMatchSummary[];
}

/**
 * Rule 5: Employer match calculation.
 * For each winner: matched = min(matchCap, matchRatio * winnings).
 * totalRaised = hammerTotal + matchedTotal.
 */
export function computeEmployerMatch(
  replays: LotReplay[],
  matchCap: number,
  matchRatio: number,
): MatchSummary {
  const bySub = new Map<string, { paddle: number; lotsWon: number; winnings: number }>();
  let hammerTotal = 0;

  for (const r of replays) {
    if (!r.standingBid) continue;
    hammerTotal += r.standingBid.amount;
    const prev = bySub.get(r.standingBid.bidderSub) ?? {
      paddle: r.standingBid.paddle,
      lotsWon: 0,
      winnings: 0,
    };
    prev.lotsWon += 1;
    prev.winnings += r.standingBid.amount;
    bySub.set(r.standingBid.bidderSub, prev);
  }

  const byWinner: WinnerMatchSummary[] = [];
  let matchedTotal = 0;
  for (const [winnerSub, info] of bySub) {
    const matched = Math.min(matchCap, matchRatio * info.winnings);
    matchedTotal += matched;
    byWinner.push({
      winnerSub,
      paddle: info.paddle,
      lotsWon: info.lotsWon,
      winnings: info.winnings,
      matched,
      capRemaining: Math.max(0, matchCap - matched),
    });
  }

  byWinner.sort((a, b) => b.winnings - a.winnings || a.winnerSub.localeCompare(b.winnerSub));

  return {
    hammerTotal,
    matchedTotal,
    totalRaised: hammerTotal + matchedTotal,
    byWinner,
  };
}

export interface AuctionSnapshot {
  replays: LotReplay[];
  match: MatchSummary;
  settlementsByLot: Map<string, Settlement>;
}

export function computeAuctionSnapshot(
  auction: Auction,
  lots: Lot[],
  bids: Bid[],
  settlements: Settlement[],
  nowIso: string,
): AuctionSnapshot {
  const replays = lots.map((lot) => replayLot(lot, bids, auction, nowIso));
  const match = computeEmployerMatch(replays, auction.matchCap, auction.matchRatio);
  const settlementsByLot = new Map(settlements.map((s) => [s.lotId, s]));
  return { replays, match, settlementsByLot };
}
