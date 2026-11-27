/**
 * Pure domain thresholds for Going Once (Charity Auction).
 */
export const CONFIG = {
  /** Increment ladder tiers: [upperBoundExclusive, increment]. */
  incrementTiers: [
    { under: 50, step: 5 },
    { under: 200, step: 10 },
    { under: 500, step: 25 },
    { under: 1000, step: 50 },
  ] as const,
  /** Increment for current price >= 1000. */
  incrementAbove1000: 100,
  /** Default soft-close trigger window (minutes before close). */
  softCloseMin: 5,
  /** Default soft-close extension (minutes after bid time). */
  extendMin: 5,
  /** Maximum total soft-close extension (minutes beyond initial closesAt). */
  maxExtendMin: 60,
  /** Window (minutes) used to measure bidding heat on the salon wall. */
  heatWindowMin: 10,
  /** Default employer match cap per winner ($). */
  defaultMatchCap: 500,
  /** Default employer match ratio (e.g. 1.0 = 100% match). */
  defaultMatchRatio: 1.0,
  /** Charity fundraising target ($) for the brass match rail. */
  charityTarget: 8000,
} as const;
