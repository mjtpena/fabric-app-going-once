# Going Once

An online charity silent auction with a fair increment ladder, a soft close that stops sniping, conflict-of-interest blocks, and a transparent employer-match meter.

![Screenshot](apps/going-once/docs/screenshot.png)


## This repository

```text
apps/going-once/   the app: React + Vite frontend, Rayfin data model (rayfin/), tests, demo walkthrough
shared/         shared package (@x10/shared): data store, sign-in runtime, UI kit, charts
tools/          deploy, seed, SQL and secrets-check scripts
```

Quick start (no Fabric tenant needed, runs in demo mode with sample data):

```bash
npm install
npm run dev
```

## The problem & rules

Workplace charity auctions often reward whoever is sitting at their desk at 16:59, leave bidders guessing the next valid increment, allow unlogged donor self-bids, and track employer matching in an opaque spreadsheet.

Going Once replays an append-only bid log deterministically:
- **Increment ladder:** <$50: +$5 · $50–$199: +$10 · $200–$499: +$25 · $500–$999: +$50 · $1,000+: +$100.
- **Soft close:** A valid bid in the final 5 minutes extends `closesAt` to 5 minutes after the bid, capped at 60 minutes total extension.
- **Conflict blocks:** Donors cannot bid on their own donated lots, organisers cannot bid, and nobody can outbid themselves.
- **Employer match:** `Σ min(matchCap, matchRatio × winnings)` per winner, shown separately from hammer totals.

## What it looks like

The centrepiece is **the salon wall**: 24 framed generated abstract paintings (colour fields from each lot's `seed`) hung on warm plaster between brass rails. Picture lights glow with bidding heat (last 10 minutes), rope rims highlight soft-close extensions, Buy Now lots carry a gold plaque, unbid lots stay dim, and the lower brass rail tracks hammer + employer match toward the charity target.

- **Lenses:** Price (`1`), Heat (`2`), Time to close (`3`), Bidder count (`4`), Vs retail (`5`).
- **Tools:** Paddle, Catalogue, Auctioneer's book, Hammer log, Receipts.
- **Fallbacks:** Pure SVG renderer works everywhere (including `?nowebgl` and `prefers-reduced-motion: reduce`), plus an accessible List view with the exact same next valid bids and match totals.

## Prerequisites

- Microsoft Fabric with the Fabric Apps workload enabled
- A Fabric workspace on a capacity with Edit permission
- Node.js 20+

## Run locally

```bash
npm install
cd apps/going-once
npm run dev        # demo mode with deterministic seed & persona switcher (port 5300)
npm run dev:fabric # connected to Fabric
```

## Deploy

```bash
cd apps/going-once
npx rayfin up --workspace-id <workspace-id>
```

## Seed

```bash
cd apps/going-once
npm run seed:fabric -- --admin-email you@org.com
```

The first persona in `src/app.config.ts` (`Eleanor Wright`) is the Organiser (admin).

## How it works

| Entity | Purpose | Row-level security |
| --- | --- | --- |
| `Auction` | Auction settings & match cap | `claims.sub.eq(item.organiserSub)` on write; `authenticated` read |
| `Lot` | Donated items & artwork seed | `claims.sub.eq(item.organiserSub)` on write; `authenticated` read |
| `Bid` | Append-only bid log | `claims.sub.eq(item.bidderSub)` on create; **no update/delete**; `authenticated` read |
| `Settlement` | Payment status per won lot | `claims.sub.eq(item.organiserSub)` on write; `authenticated` read |

Pure rules in `src/domain/rules.ts` implement the increment ladder, `closeTimeAfter`, deterministic tie/void replay, conflict detection, and employer match calculation.

## Known limits

- Cross-entity conflict checks (donor vs bidder, self-outbidding) are enforced in `src/domain/auction.ts` and during deterministic replay in `src/domain/rules.ts` because Rayfin RLS policies evaluate single-row predicates.
- Supports workplace fundraising transparency; not tax or charitable-receipting advice.

## Later

- Proxy/max-bid autobidding and printable tax-deductible receipt PDFs.

## Gallery

**Title:** 12 Days of Fabric Apps: Day 7.8 – Going Once

**Blurb:** End 16:59 desk sniping in your company charity auction. Going Once is a gallery-style silent auction built on Fabric Apps for AI at Work. Twenty-four lots hang as framed procedural paintings on a warm plaster salon wall, lit by live bidding heat and anchored by a brass employer-match rail. Every bid is append-only and replayed deterministically with a clear increment ladder, five-minute soft-close extensions, automatic donor and self-outbid blocks, and transparent per-winner match caps.

**Tags:** `Partner | 12 Days of Fabric Apps`

## License

MIT. See [LICENSE](LICENSE).
