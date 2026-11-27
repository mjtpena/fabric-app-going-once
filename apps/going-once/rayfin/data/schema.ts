import { AppMarker } from './AppMarker.js';
import { Auction } from './Auction.js';
import { Bid } from './Bid.js';
import { Lot } from './Lot.js';
import { Person } from './Person.js';
import { Settlement } from './Settlement.js';

export type AppSchema = {
  Person: Person;
  AppMarker: AppMarker;
  Auction: Auction;
  Lot: Lot;
  Bid: Bid;
  Settlement: Settlement;
};

export const schema = [Person, AppMarker, Auction, Lot, Bid, Settlement];
