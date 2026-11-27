import type { EntityDefs } from '@x10/shared/data';
import { AppMarkerDef, PersonDef, type AppMarker, type Person } from '@x10/shared/identity';

export type AuctionStatus = 'draft' | 'open' | 'closed' | 'settled';

export const limits = {
  auctionName: { min: 3, max: 80 },
  charity: { max: 80 },
  lotTitle: { min: 3, max: 80 },
  blurb: { max: 400 },
  donorName: { max: 80 },
} as const;

export interface Auction {
  id: string;
  name: string;
  charity: string;
  closesAt: string;
  softCloseMin: number;
  extendMin: number;
  maxExtendMin: number;
  matchCap: number;
  matchRatio: number;
  organiserSub: string;
  status: AuctionStatus;
}

export interface Lot {
  id: string;
  auctionId: string;
  organiserSub: string;
  title: string;
  blurb: string;
  donorSub: string | null;
  donorName: string;
  retailValue: number;
  startPrice: number;
  buyNow: number | null;
  closesAt: string;
  seed: number;
}

export interface Bid {
  id: string;
  lotId: string;
  auctionId: string;
  bidderSub: string;
  paddle: number;
  amount: number;
  placedAt: string;
}

export interface Settlement {
  id: string;
  lotId: string;
  auctionId: string;
  organiserSub: string;
  winnerSub: string;
  hammer: number;
  paid: boolean;
  paidAt: string | null;
  matched: number;
}

export type Schema = {
  Person: Person;
  AppMarker: AppMarker;
  Auction: Auction;
  Lot: Lot;
  Bid: Bid;
  Settlement: Settlement;
};

export const defs: EntityDefs<Schema> = {
  Person: PersonDef,
  AppMarker: AppMarkerDef,
  Auction: {
    name: 'Auction',
    fields: {
      id: 'uuid',
      name: 'text',
      charity: 'text',
      closesAt: 'date',
      softCloseMin: 'int',
      extendMin: 'int',
      maxExtendMin: 'int',
      matchCap: 'decimal',
      matchRatio: 'decimal',
      organiserSub: 'text',
      status: 'set',
    },
  },
  Lot: {
    name: 'Lot',
    fields: {
      id: 'uuid',
      auctionId: 'uuid',
      organiserSub: 'text',
      title: 'text',
      blurb: 'text',
      donorSub: 'text',
      donorName: 'text',
      retailValue: 'decimal',
      startPrice: 'decimal',
      buyNow: 'decimal',
      closesAt: 'date',
      seed: 'int',
    },
  },
  Bid: {
    name: 'Bid',
    fields: {
      id: 'uuid',
      lotId: 'uuid',
      auctionId: 'uuid',
      bidderSub: 'text',
      paddle: 'int',
      amount: 'decimal',
      placedAt: 'date',
    },
  },
  Settlement: {
    name: 'Settlement',
    fields: {
      id: 'uuid',
      lotId: 'uuid',
      auctionId: 'uuid',
      organiserSub: 'text',
      winnerSub: 'text',
      hammer: 'decimal',
      paid: 'bool',
      paidAt: 'date',
      matched: 'decimal',
    },
  },
};
