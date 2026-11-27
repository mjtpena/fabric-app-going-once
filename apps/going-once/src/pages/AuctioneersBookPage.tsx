import { useCallback, useState } from 'react';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync } from '@x10/shared/lib';
import {
  Badge,
  Button,
  DataState,
  InlineError,
  PageHeader,
  Section,
  Stat,
  StatStrip,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
} from '@x10/shared/ui';

import { loadAuctionBundle, markSettlementPaid } from '../domain/auction';

export function AuctioneersBookPage() {
  const { store, me } = useApp();
  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const bundle = state.data;
  const snapshot = bundle?.snapshot;

  const voidConflicts = (snapshot?.replays ?? []).flatMap((r) =>
    r.entries
      .filter((e) => e.status === 'void' && e.voidReason?.toLowerCase().includes('conflict'))
      .map((e) => ({ lotTitle: r.lot.title, entry: e })),
  );

  return (
    <AppShell>
      <PageHeader title="Auctioneer's book" subtitle="Organiser oversight: conflicts, extensions, and settlement" />
      <DataState state={state}>
        {() =>
          bundle?.auction && snapshot ? (
            <div className="space-y-6">
              <StatStrip>
                <Stat label="Hammer total" value={`$${snapshot.match.hammerTotal.toLocaleString()}`} />
                <Stat label="Employer match" value={`$${snapshot.match.matchedTotal.toLocaleString()}`} />
                <Stat label="Total raised" value={`$${snapshot.match.totalRaised.toLocaleString()}`} />
                <Stat label="Blocked conflicts" value={String(voidConflicts.length)} />
              </StatStrip>

              {error && <InlineError error={error} />}

              <Section title="Lot settlement ledger">
                <TableWrap>
                  <Table>
                    <thead>
                      <Tr>
                        <Th>Lot</Th>
                        <Th>Donor</Th>
                        <Th numeric>Standing</Th>
                        <Th>Winner paddle</Th>
                        <Th>Payment</Th>
                        <Th numeric>Action</Th>
                      </Tr>
                    </thead>
                    <tbody>
                      {snapshot.replays.map((r) => {
                        const settlement = snapshot.settlementsByLot.get(r.lot.id);
                        return (
                          <Tr key={r.lot.id}>
                            <Td className="font-medium">{r.lot.title}</Td>
                            <Td className="text-muted">{r.lot.donorName}</Td>
                            <Td numeric>{r.standingPrice !== null ? `$${r.standingPrice}` : '—'}</Td>
                            <Td className="font-mono text-muted">
                              {r.standingBid ? `#${r.standingBid.paddle}` : '—'}
                            </Td>
                            <Td>
                              <Badge tone={settlement?.paid ? 'ok' : 'neutral'}>
                                {settlement?.paid ? 'Paid' : 'Pending'}
                              </Badge>
                            </Td>
                            <Td numeric>
                              {r.standingBid && me.isAdmin && (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={busyId === r.lot.id}
                                  onClick={async () => {
                                    setError(null);
                                    setBusyId(r.lot.id);
                                    try {
                                      await markSettlementPaid(
                                        store,
                                        me,
                                        bundle.auction!,
                                        r.lot,
                                        r.standingBid!.bidderSub,
                                        r.standingBid!.amount,
                                        0,
                                        settlement,
                                      );
                                      await state.reload();
                                    } catch (err) {
                                      setError(err instanceof Error ? err.message : 'Failed');
                                    } finally {
                                      setBusyId(null);
                                    }
                                  }}
                                >
                                  {settlement?.paid ? 'Unmark' : 'Mark paid'}
                                </Button>
                              )}
                            </Td>
                          </Tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </TableWrap>
              </Section>
            </div>
          ) : null
        }
      </DataState>
    </AppShell>
  );
}
