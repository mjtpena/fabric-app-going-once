import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync, usePolling } from '@x10/shared/lib';
import {
  Badge,
  Button,
  Callout,
  Card,
  DataState,
  Field,
  InlineError,
  Input,
  PageHeader,
  Select,
  Stat,
  StatStrip,
} from '@x10/shared/ui';

import { loadAuctionBundle, paddleForPerson, placeBid } from '../domain/auction';

export function PaddlePage() {
  const { store, me } = useApp();
  const [params] = useSearchParams();
  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  usePolling(state.reload, 5000);

  const [lotId, setLotId] = useState(params.get('lot') ?? '');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const bundle = state.data;
  const activeLotId = lotId || bundle?.lots[0]?.id || '';
  const replay = bundle?.snapshot?.replays.find((r) => r.lot.id === activeLotId) ?? null;

  useEffect(() => {
    if (replay) {
      setAmount(String(replay.nextValidBid));
    }
  }, [replay?.lot.id, replay?.nextValidBid]);

  async function submitBid(bidAmount: number) {
    if (!bundle?.auction || !replay) return;
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      await placeBid(store, me, bundle.auction, replay.lot, bidAmount);
      setNotice(`Paddle #${paddleForPerson(me.sub)} placed $${bidAmount} on ${replay.lot.title}.`);
      await state.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bid could not be placed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Paddle" subtitle={`Your paddle #${paddleForPerson(me.sub)} · next valid bid prefilled`} />
      <DataState state={state}>
        {() =>
          bundle?.auction && replay ? (
            <div className="space-y-6 max-w-2xl">
              <StatStrip>
                <Stat
                  label="Standing bid"
                  value={replay.standingPrice !== null ? `$${replay.standingPrice}` : 'No bids'}
                />
                <Stat label="Next valid bid" value={`$${replay.nextValidBid}`} />
                <Stat label="Retail value" value={`$${replay.lot.retailValue}`} />
                <Stat
                  label="Status"
                  value={replay.closedByBuyNow ? 'Buy Now' : replay.isClosed ? 'Closed' : 'Open'}
                />
              </StatStrip>

              <Card>
                <div className="space-y-4">
                  <Field label="Select lot" htmlFor="paddle-lot">
                    <Select
                      id="paddle-lot"
                      aria-label="Select lot"
                      value={activeLotId}
                      onChange={(e) => {
                        setLotId(e.target.value);
                        setError(null);
                        setNotice(null);
                      }}
                    >
                      {bundle.snapshot?.replays.map((r) => (
                        <option key={r.lot.id} value={r.lot.id}>
                          {r.lot.title} — {r.standingPrice !== null ? `$${r.standingPrice}` : `Starts $${r.lot.startPrice}`}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <p className="text-sm text-muted">{replay.lot.blurb}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-muted">
                    <Badge tone="neutral">Donor: {replay.lot.donorName}</Badge>
                    {replay.extensionCount > 0 && (
                      <Badge tone="warn">Soft close extended +{replay.extensionMinutesUsed}m</Badge>
                    )}
                    {replay.lot.buyNow !== null && !replay.isClosed && (
                      <Badge tone="ok">Buy Now: ${replay.lot.buyNow}</Badge>
                    )}
                  </div>

                  <Field label="Your bid ($)" htmlFor="paddle-amount">
                    <Input
                      id="paddle-amount"
                      aria-label="Your bid"
                      type="number"
                      min={replay.nextValidBid}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </Field>

                  {error && <InlineError error={error} />}
                  {notice && (
                    <Callout tone="ok" title="Bid recorded">
                      {notice}
                    </Callout>
                  )}

                  <div className="flex flex-wrap gap-3 justify-end">
                    {replay.lot.buyNow !== null && !replay.isClosed && (
                      <Button
                        variant="secondary"
                        disabled={saving}
                        onClick={() => submitBid(replay.lot.buyNow!)}
                      >
                        Buy Now (${replay.lot.buyNow})
                      </Button>
                    )}
                    <Button
                      disabled={saving || replay.isClosed}
                      onClick={() => submitBid(Number(amount) || replay.nextValidBid)}
                    >
                      {saving ? 'Placing bid…' : `Place bid ($${amount || replay.nextValidBid})`}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          ) : null
        }
      </DataState>
    </AppShell>
  );
}
