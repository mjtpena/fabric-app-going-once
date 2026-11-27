import { useCallback, useState } from 'react';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync } from '@x10/shared/lib';
import {
  Badge,
  Card,
  DataState,
  Field,
  PageHeader,
  Select,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
} from '@x10/shared/ui';

import { loadAuctionBundle } from '../domain/auction';

export function HammerLogPage() {
  const { store } = useApp();
  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  const [lotId, setLotId] = useState('');

  const bundle = state.data;
  const activeLotId = lotId || bundle?.lots[0]?.id || '';
  const replay = bundle?.snapshot?.replays.find((r) => r.lot.id === activeLotId) ?? null;

  return (
    <AppShell>
      <PageHeader title="Hammer log" subtitle="Deterministic bid replay, soft-close extensions, and void bids" />
      <DataState state={state}>
        {() =>
          bundle && replay ? (
            <div className="space-y-6">
              <Card>
                <Field label="Inspect lot replay" htmlFor="hammer-lot">
                  <Select
                    id="hammer-lot"
                    aria-label="Inspect lot replay"
                    value={activeLotId}
                    onChange={(e) => setLotId(e.target.value)}
                  >
                    {bundle.snapshot?.replays.map((r) => (
                      <option key={r.lot.id} value={r.lot.id}>
                        {r.lot.title} ({r.entries.length} bids)
                      </option>
                    ))}
                  </Select>
                </Field>
              </Card>

              <TableWrap>
                <Table>
                  <thead>
                    <Tr>
                      <Th>Placed at</Th>
                      <Th>Paddle</Th>
                      <Th numeric>Amount</Th>
                      <Th>Status</Th>
                      <Th>Replay note</Th>
                    </Tr>
                  </thead>
                  <tbody>
                    {replay.entries.map((e) => (
                      <Tr key={e.bid.id}>
                        <Td className="font-mono text-muted">
                          {e.bid.placedAt.slice(11, 19)} UTC
                        </Td>
                        <Td className="font-mono">#{e.bid.paddle}</Td>
                        <Td numeric>${e.bid.amount}</Td>
                        <Td>
                          <Badge tone={e.status === 'accepted' ? 'ok' : 'bad'}>
                            {e.status === 'accepted' ? 'Accepted' : 'Void'}
                          </Badge>
                        </Td>
                        <Td className="text-muted">
                          {e.voidReason ??
                            (e.triggeredBuyNow
                              ? 'Buy Now — lot closed'
                              : e.extendedCloseTo
                                ? `Soft close extended to ${e.extendedCloseTo.slice(11, 19)} UTC`
                                : 'Standing bid updated')}
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableWrap>
            </div>
          ) : null
        }
      </DataState>
    </AppShell>
  );
}
