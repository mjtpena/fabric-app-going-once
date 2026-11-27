import { useCallback } from 'react';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync } from '@x10/shared/lib';
import {
  DataState,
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

import { loadAuctionBundle } from '../domain/auction';

export function ReceiptsPage() {
  const { store } = useApp();
  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  const bundle = state.data;
  const match = bundle?.snapshot?.match;

  return (
    <AppShell>
      <PageHeader title="Receipts" subtitle="Winnings and employer match cap per bidder" />
      <DataState state={state}>
        {() =>
          bundle?.auction && match ? (
            <div className="space-y-6">
              <StatStrip>
                <Stat label="Hammer total" value={`$${match.hammerTotal.toLocaleString()}`} />
                <Stat label="Employer match" value={`$${match.matchedTotal.toLocaleString()}`} />
                <Stat label="Total raised" value={`$${match.totalRaised.toLocaleString()}`} />
                <Stat label="Cap per person" value={`$${bundle.auction.matchCap}`} />
              </StatStrip>

              <Section title="Match breakdown by winner">
                <TableWrap>
                  <Table>
                    <thead>
                      <Tr>
                        <Th>Paddle</Th>
                        <Th numeric>Lots won</Th>
                        <Th numeric>Winnings</Th>
                        <Th numeric>Employer match</Th>
                        <Th numeric>Cap remaining</Th>
                      </Tr>
                    </thead>
                    <tbody>
                      {match.byWinner.map((w) => (
                        <Tr key={w.winnerSub}>
                          <Td className="font-mono font-medium">#{w.paddle}</Td>
                          <Td numeric>{w.lotsWon}</Td>
                          <Td numeric>${w.winnings.toLocaleString()}</Td>
                          <Td numeric className="font-semibold">
                            ${w.matched.toLocaleString()}
                          </Td>
                          <Td numeric className="text-muted">
                            ${w.capRemaining.toLocaleString()}
                          </Td>
                        </Tr>
                      ))}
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
