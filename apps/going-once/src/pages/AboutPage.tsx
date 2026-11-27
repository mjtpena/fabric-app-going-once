import { AppShell } from '@x10/shared/runtime';
import { Callout, Card, PageHeader, Section } from '@x10/shared/ui';

import { CONFIG } from '../domain/config';

export function AboutPage() {
  return (
    <AppShell>
      <PageHeader title="About Going Once" subtitle="Fair charity silent auction with soft close & transparent match" />
      <div className="space-y-6 max-w-3xl">
        <Section title="Why this exists">
          <Card>
            <p className="text-sm leading-relaxed text-fg">
              Office charity auctions often turn into last-second desk sniping, unclear bid
              increments, unlogged conflict-of-interest bids, and opaque employer-match
              spreadsheets. Going Once enforces every rule deterministically from an append-only
              bid log.
            </p>
          </Card>
        </Section>

        <Section title="Rules & thresholds">
          <Card>
            <ul className="space-y-2 text-sm text-fg list-disc pl-5">
              <li>
                <strong>Increment ladder:</strong> Under $50: +$5 · $50–$199: +$10 · $200–$499:
                +$25 · $500–$999: +$50 · $1,000+: +$100.
              </li>
              <li>
                <strong>Soft close:</strong> A valid bid in the final {CONFIG.softCloseMin} minutes
                extends the lot&apos;s close time to {CONFIG.extendMin} minutes after the bid, up
                to {CONFIG.maxExtendMin} minutes of total extension.
              </li>
              <li>
                <strong>Deterministic replay:</strong> Bids are append-only and replayed by{' '}
                <code>placedAt</code> then <code>id</code>. Ties or stale bids are marked void
                (&ldquo;Outbid at placement&rdquo;). Meeting Buy Now closes the lot immediately.
              </li>
              <li>
                <strong>Conflicts:</strong> Donors cannot bid on their own donated lots, organisers
                cannot bid, and no bidder may outbid their own standing bid.
              </li>
              <li>
                <strong>Employer match:</strong> Per winner,{' '}
                <code>matched = min(cap, ratio × winnings)</code> (default cap $
                {CONFIG.defaultMatchCap}, ratio {CONFIG.defaultMatchRatio}×).
              </li>
            </ul>
          </Card>
        </Section>

        <Callout tone="neutral" title="Note">
          This app supports workplace charity fundraising and transparent bid replay; it is not
          tax, legal, or charitable-receipting advice.
        </Callout>
      </div>
    </AppShell>
  );
}
