import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, useApp } from '@x10/shared/runtime';
import { useAsync } from '@x10/shared/lib';
import {
  Badge,
  Button,
  DataState,
  PageHeader,
  SearchInput,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
} from '@x10/shared/ui';

import { loadAuctionBundle } from '../domain/auction';

export function CataloguePage() {
  const { store } = useApp();
  const navigate = useNavigate();
  const load = useCallback(() => loadAuctionBundle(store), [store]);
  const state = useAsync(load, [load]);
  const [query, setQuery] = useState('');

  const bundle = state.data;
  const replays = (bundle?.snapshot?.replays ?? []).filter((r) =>
    r.lot.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <AppShell>
      <PageHeader
        title="Catalogue"
        subtitle="Browse all 24 charity lots"
        actions={
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Filter lots…"
            aria-label="Filter lots"
          />
        }
      />
      <DataState state={state}>
        {() => (
          <TableWrap>
            <Table>
              <thead>
                <Tr>
                  <Th>Lot</Th>
                  <Th>Donor</Th>
                  <Th numeric>Retail</Th>
                  <Th numeric>Standing</Th>
                  <Th numeric>Next valid</Th>
                  <Th>Status</Th>
                  <Th numeric>Action</Th>
                </Tr>
              </thead>
              <tbody>
                {replays.map((r) => (
                  <Tr key={r.lot.id}>
                    <Td className="font-medium">{r.lot.title}</Td>
                    <Td className="text-muted">{r.lot.donorName}</Td>
                    <Td numeric className="text-muted">${r.lot.retailValue}</Td>
                    <Td numeric>{r.standingPrice !== null ? `$${r.standingPrice}` : '—'}</Td>
                    <Td numeric className="font-semibold">${r.nextValidBid}</Td>
                    <Td>
                      <Badge tone={r.isClosed ? 'neutral' : r.extensionCount > 0 ? 'warn' : 'ok'}>
                        {r.closedByBuyNow ? 'Buy Now' : r.isClosed ? 'Sold' : 'Open'}
                      </Badge>
                    </Td>
                    <Td numeric>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate(`/paddle?lot=${r.lot.id}`)}
                      >
                        Bid
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </DataState>
    </AppShell>
  );
}
