import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync, usePolling } from '@x10/shared/lib';
import {
  Badge,
  DataState,
  Legend,
  LensBar,
  StagePage,
  Table,
  TableWrap,
  Td,
  Th,
  TodayPanel,
  Tr,
  ViewAsSwitch,
  ViewToggle,
  type TodayItem,
} from '@x10/shared/ui';

import { loadAuctionBundle } from '../domain/auction';
import { MS_PER_MIN } from '../domain/rules';
import { SalonWallStage, type SalonLens } from '../salon/SalonWallStage';

const LENSES: Array<{ value: SalonLens; label: string; key: string }> = [
  { value: 'price', label: 'Price', key: '1' },
  { value: 'heat', label: 'Heat', key: '2' },
  { value: 'closing', label: 'Time to close', key: '3' },
  { value: 'bidders', label: 'Bidder count', key: '4' },
  { value: 'retail', label: 'Vs retail', key: '5' },
];

export function HomePage() {
  const { store, me } = useApp();
  const navigate = useNavigate();

  const [view, setView] = useState<'stage' | 'list'>('stage');
  const [lens, setLens] = useState<SalonLens>('price');
  const [viewAs, setViewAs] = useState<'bidder' | 'organiser'>(me.isAdmin ? 'organiser' : 'bidder');
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  usePolling(state.reload, 5000);

  const bundle = state.data;
  const snapshot = bundle?.snapshot;

  const todayItems: TodayItem[] = useMemo(() => {
    if (!snapshot || !bundle) return [];
    const items: TodayItem[] = [];
    const nowMs = Date.parse(bundle.nowIso);

    const winning = snapshot.replays.filter((r) => r.standingBid?.bidderSub === me.sub);
    if (winning.length > 0) {
      items.push({
        id: `win-${winning[0].lot.id}`,
        title: `Winning ${winning.length} lot${winning.length === 1 ? '' : 's'}`,
        meta: `${winning[0].lot.title} at $${winning[0].standingPrice}`,
        severity: 'ok',
      });
    }

    const outbid = snapshot.replays.filter(
      (r) =>
        r.standingBid?.bidderSub !== me.sub &&
        r.entries.some((e) => e.status === 'accepted' && e.bid.bidderSub === me.sub),
    );
    if (outbid.length > 0) {
      items.push({
        id: `outbid-${outbid[0].lot.id}`,
        title: `Outbid on ${outbid[0].lot.title}`,
        meta: `Next valid bid $${outbid[0].nextValidBid}`,
        severity: 'warn',
      });
    }

    const closingSoon = snapshot.replays.filter(
      (r) => !r.isClosed && Date.parse(r.effectiveClosesAt) - nowMs <= 30 * MS_PER_MIN,
    );
    if (closingSoon.length > 0) {
      items.push({
        id: `closing-${closingSoon[0].lot.id}`,
        title: `${closingSoon.length} lots closing within 30m`,
        meta: `${closingSoon[0].lot.title} (soft close active)`,
        severity: 'bad',
      });
    }

    const noBids = snapshot.replays.filter((r) => r.standingPrice === null && !r.isClosed);
    if (noBids.length > 0) {
      items.push({
        id: `nobids-${noBids[0].lot.id}`,
        title: `${noBids.length} lots without a bid`,
        meta: `${noBids[0].lot.title} starts at $${noBids[0].lot.startPrice}`,
        severity: 'info',
      });
    }

    return items.slice(0, 5);
  }, [snapshot, bundle, me.sub]);

  const handleSelectToday = useCallback((item: TodayItem) => {
    const lotId = item.id.split('-').slice(1).join('-');
    if (lotId) setSelectedLotId(lotId);
    if (item.id.startsWith('closing-')) setLens('closing');
  }, []);

  const selectedReplay = snapshot?.replays.find((r) => r.lot.id === selectedLotId) ?? null;

  return (
    <AppShell immersive>
      <DataState state={state}>
        {() =>
          bundle?.auction && snapshot ? (
            <StagePage
              label="The salon wall"
              view={view}
              title={bundle.auction.name}
              meta={`${bundle.auction.charity} · $${snapshot.match.totalRaised.toLocaleString()} raised ($${snapshot.match.matchedTotal.toLocaleString()} matched)`}
              breadcrumb={[
                { label: 'All 24 lots', onClick: () => setSelectedLotId(null) },
                ...(selectedReplay
                  ? [
                      {
                        label: `${selectedReplay.lot.title} ($${selectedReplay.standingPrice ?? selectedReplay.lot.startPrice})`,
                        onClick: () => navigate(`/paddle?lot=${selectedReplay.lot.id}`),
                      },
                    ]
                  : []),
              ]}
              topRight={
                <ViewToggle
                  value={view}
                  onChange={setView}
                  stageLabel="Salon"
                  glass={view === 'stage'}
                />
              }
              lenses={<LensBar lenses={LENSES} value={lens} onChange={setLens} />}
              legend={
                <Legend
                  title="Frame cues"
                  items={[
                    { label: 'Bidding heat (10m)', color: 'var(--accent-9)' },
                    { label: 'Soft-close extended', color: 'var(--warn-9)' },
                    { label: 'No bids (dim)', color: 'var(--fg-muted)' },
                  ]}
                  collapsible
                />
              }
              bottomRight={
                <ViewAsSwitch
                  options={[
                    { value: 'bidder', label: 'Bidder' },
                    { value: 'organiser', label: 'Organiser' },
                  ]}
                  value={viewAs}
                  onChange={setViewAs}
                />
              }
              side={
                <TodayPanel
                  bare
                  items={todayItems}
                  activeId={selectedLotId ? `closing-${selectedLotId}` : undefined}
                  onSelect={handleSelectToday}
                />
              }
              sideCount={todayItems.length}
              stage={
                <SalonWallStage
                  snapshot={snapshot}
                  lens={lens}
                  selectedLotId={selectedLotId}
                  onSelectLot={setSelectedLotId}
                  nowIso={bundle.nowIso}
                />
              }
              list={
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-mono">
                    <span data-testid="list-match-total">
                      Hammer ${snapshot.match.hammerTotal.toLocaleString()} + Match $
                      {snapshot.match.matchedTotal.toLocaleString()} = $
                      {snapshot.match.totalRaised.toLocaleString()}
                    </span>
                  </div>
                  <TableWrap>
                    <Table>
                      <thead>
                        <Tr>
                          <Th>Lot</Th>
                          <Th>Donor</Th>
                          <Th numeric>Standing</Th>
                          <Th numeric>Next valid</Th>
                          <Th numeric>Retail</Th>
                          <Th>Status</Th>
                        </Tr>
                      </thead>
                      <tbody>
                        {snapshot.replays.map((r) => (
                          <Tr key={r.lot.id}>
                            <Td className="font-medium">{r.lot.title}</Td>
                            <Td className="text-muted">{r.lot.donorName}</Td>
                            <Td numeric>
                              {r.standingPrice !== null ? `$${r.standingPrice}` : '—'}
                            </Td>
                            <Td numeric className="font-semibold">
                              ${r.nextValidBid}
                            </Td>
                            <Td numeric className="text-muted">
                              ${r.lot.retailValue}
                            </Td>
                            <Td>
                              <Badge
                                tone={
                                  r.closedByBuyNow
                                    ? 'ok'
                                    : r.isClosed
                                      ? 'neutral'
                                      : r.extensionCount > 0
                                        ? 'warn'
                                        : 'ok'
                                }
                              >
                                {r.closedByBuyNow
                                  ? 'Buy Now'
                                  : r.isClosed
                                    ? 'Sold'
                                    : r.extensionCount > 0
                                      ? `Extended (${r.extensionMinutesUsed}m)`
                                      : 'Open'}
                              </Badge>
                            </Td>
                          </Tr>
                        ))}
                      </tbody>
                    </Table>
                  </TableWrap>
                </div>
              }
            />
          ) : null
        }
      </DataState>
    </AppShell>
  );
}
