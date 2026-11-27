import { useThemeColors } from '@x10/shared/ui';

import { CONFIG } from '../domain/config';
import type { AuctionSnapshot, LotReplay } from '../domain/rules';
import { MS_PER_MIN } from '../domain/rules';

export type SalonLens = 'price' | 'heat' | 'closing' | 'bidders' | 'retail';

interface SalonWallStageProps {
  snapshot: AuctionSnapshot;
  lens: SalonLens;
  selectedLotId: string | null;
  onSelectLot: (lotId: string | null) => void;
  nowIso: string;
}

const ART_PALETTES = [
  ['#2b3a4a', '#c99b4a', '#e8dcc8'],
  ['#4a3525', '#d48c46', '#f0e6d2'],
  ['#2f4240', '#b88a44', '#dfd7c8'],
  ['#3c3347', '#c29252', '#ebe2d3'],
  ['#5c3d2e', '#d9a45b', '#e9dfd0'],
  ['#28363d', '#9e7b47', '#e5dec9'],
];

function formatMinsLeft(closesAt: string, nowIso: string): string {
  const mins = Math.max(0, Math.round((Date.parse(closesAt) - Date.parse(nowIso)) / MS_PER_MIN));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  }
  return `${mins}m`;
}

export function SalonWallStage({
  snapshot,
  lens,
  selectedLotId,
  onSelectLot,
  nowIso,
}: SalonWallStageProps) {
  const colors = useThemeColors();
  const isDark = colors.dark;

  const pal = isDark
    ? {
        wallTop: '#1b1917',
        wallBot: '#141210',
        brass: '#c9a049',
        brassDark: '#7a5d22',
        frame: '#2d2722',
        frameBorder: '#4a4035',
        plaque: '#241f1a',
        text: '#efe9df',
        muted: '#9e958a',
        sold: '#c95c3c',
      }
    : {
        wallTop: '#f2ece2',
        wallBot: '#e7dfd2',
        brass: '#a37b27',
        brassDark: '#6b4f15',
        frame: '#3d342b',
        frameBorder: '#6e5c49',
        plaque: '#f7f2e8',
        text: '#2a241e',
        muted: '#6e6459',
        sold: '#b84b2c',
      };

  const { match, replays } = snapshot;
  const targetRatio = Math.min(1, match.totalRaised / CONFIG.charityTarget);
  const hammerRatio = Math.min(1, match.hammerTotal / CONFIG.charityTarget);

  return (
    <div
      className="relative flex h-full w-[calc(100%-var(--side-w,0px))] items-center justify-center overflow-hidden px-4 select-none"
      data-testid="salon-stage"
    >
      <div className="relative h-full w-full max-w-[960px] max-h-[680px]">
        <svg
          viewBox="0 0 920 620"
          className="h-full w-full"
          role="img"
          aria-label="Salon gallery wall of 24 charity auction lots and employer match brass rail"
        >
          <defs>
            <linearGradient id="salon-plaster" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.wallTop} />
              <stop offset="100%" stopColor={pal.wallBot} />
            </linearGradient>
            <linearGradient id="salon-brass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={pal.brassDark} />
              <stop offset="50%" stopColor={pal.brass} />
              <stop offset="100%" stopColor={pal.brassDark} />
            </linearGradient>
          </defs>

          {/* Warm plaster wall */}
          <rect x="0" y="0" width="920" height="620" fill="url(#salon-plaster)" />

          {/* Upper brass picture rail */}
          <rect x="28" y="18" width="864" height="6" rx="3" fill="url(#salon-brass)" />

          {/* 24 Framed Lots in 6x4 salon grid */}
          {replays.slice(0, 24).map((r: LotReplay, idx: number) => {
            const col = idx % 6;
            const row = Math.floor(idx / 6);
            const x = 38 + col * 144;
            const y = 38 + row * 124;
            const w = 128;
            const h = 92;

            const isSelected = selectedLotId === r.lot.id;
            const isDim = r.standingPrice === null && !r.isClosed;
            const art = ART_PALETTES[r.lot.seed % ART_PALETTES.length];
            const splitX = 24 + (r.lot.seed % 48);
            const circleY = 20 + (r.lot.seed % 34);

            const minsLeft = Math.max(
              0,
              Math.round((Date.parse(r.effectiveClosesAt) - Date.parse(nowIso)) / MS_PER_MIN),
            );
            const isClosingSoon = !r.isClosed && minsLeft <= 30;
            const hasHeat = r.heatCount > 0;

            const lensLabel =
              lens === 'price'
                ? r.standingPrice !== null
                  ? `$${r.standingPrice}`
                  : 'No bids'
                : lens === 'heat'
                  ? hasHeat
                    ? `${r.heatCount} hot`
                    : 'Calm'
                  : lens === 'closing'
                    ? r.isClosed
                      ? 'Closed'
                      : formatMinsLeft(r.effectiveClosesAt, nowIso)
                    : lens === 'bidders'
                      ? `${r.uniqueBidders} bidder${r.uniqueBidders === 1 ? '' : 's'}`
                      : r.standingPrice !== null
                        ? `${Math.round(r.priceToRetailRatio * 100)}% RRP`
                        : '0% RRP';

            return (
              <g
                key={r.lot.id}
                transform={`translate(${x}, ${y})`}
                data-testid={`salon-lot-${r.lot.id}`}
                className="cursor-pointer"
                opacity={isDim ? 0.58 : 1}
                role="button"
                tabIndex={0}
                aria-label={`${r.lot.title}, ${r.standingPrice !== null ? `standing bid $${r.standingPrice}` : 'no bids'}, next valid bid $${r.nextValidBid}`}
                onClick={() => onSelectLot(isSelected ? null : r.lot.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLot(isSelected ? null : r.lot.id);
                  }
                }}
              >
                {/* Picture light glow for bidding heat */}
                {hasHeat && (
                  <ellipse
                    cx={w / 2}
                    cy={-2}
                    rx={36}
                    ry={10}
                    fill={pal.brass}
                    opacity={Math.min(0.65, 0.25 + r.heatCount * 0.15)}
                  />
                )}
                {/* Brass picture light fixture */}
                <rect x={w / 2 - 14} y={-6} width={28} height={4} rx={2} fill={pal.brass} />

                {/* Rope rim (gold & dashed if extended via soft close) */}
                <rect
                  x={-3}
                  y={-3}
                  width={w + 6}
                  height={h + 6}
                  rx={5}
                  fill="none"
                  stroke={
                    isSelected
                      ? pal.brass
                      : r.extensionCount > 0 || isClosingSoon
                        ? pal.brass
                        : pal.frameBorder
                  }
                  strokeWidth={isSelected ? 2.5 : r.extensionCount > 0 ? 1.8 : 1}
                  strokeDasharray={r.extensionCount > 0 ? '5 3' : undefined}
                />

                {/* Outer frame */}
                <rect x={0} y={0} width={w} height={h} rx={3} fill={pal.frame} />

                {/* Generated abstract painting from lot.seed */}
                <g transform="translate(8, 8)">
                  <rect x={0} y={0} width={w - 16} height={h - 16} fill={art[2]} />
                  <rect x={0} y={0} width={splitX} height={h - 16} fill={art[0]} opacity="0.88" />
                  <circle cx={splitX + 18} cy={circleY} r={18} fill={art[1]} opacity="0.92" />
                  <rect
                    x={splitX - 10}
                    y={h - 32}
                    width={44}
                    height={10}
                    fill={art[1]}
                    opacity="0.7"
                  />
                </g>

                {/* Sold sticker or Buy Now gold plaque */}
                {r.closedByBuyNow ? (
                  <g transform={`translate(${w - 46}, 6)`}>
                    <rect x={0} y={0} width={40} height={14} rx={3} fill={pal.brass} />
                    <text
                      x={20}
                      y={10}
                      textAnchor="middle"
                      fill="#1a140a"
                      fontSize="7.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      BUY NOW
                    </text>
                  </g>
                ) : r.isClosed ? (
                  <circle cx={w - 12} cy={12} r={6} fill={pal.sold} />
                ) : null}

                {/* Brass plaque under frame */}
                <rect
                  x={12}
                  y={h + 4}
                  width={w - 24}
                  height={18}
                  rx={3}
                  fill={pal.plaque}
                  stroke={pal.brass}
                  strokeWidth="0.9"
                />
                <text
                  x={w / 2}
                  y={h + 16}
                  textAnchor="middle"
                  fill={pal.text}
                  fontSize="10"
                  fontFamily="var(--font-mono, monospace)"
                  fontWeight="700"
                >
                  {lensLabel}
                </text>
              </g>
            );
          })}

          {/* Lower brass rail: Employer Match Meter */}
          <g transform="translate(36, 548)" data-testid="match-meter">
            <rect
              x={0}
              y={0}
              width={848}
              height={54}
              rx={8}
              fill={pal.plaque}
              stroke="url(#salon-brass)"
              strokeWidth="2"
            />
            <text
              x={16}
              y={20}
              fill={pal.muted}
              fontSize="10"
              fontFamily="var(--font-mono, monospace)"
              letterSpacing="0.06em"
            >
              EMPLOYER MATCH RAIL · TARGET ${CONFIG.charityTarget.toLocaleString()}
            </text>
            <text
              x={832}
              y={20}
              textAnchor="end"
              fill={pal.text}
              fontSize="11.5"
              fontFamily="var(--font-mono, monospace)"
              fontWeight="700"
              data-testid="match-meter-total"
            >
              Hammer ${match.hammerTotal.toLocaleString()} + Match ${match.matchedTotal.toLocaleString()} = ${match.totalRaised.toLocaleString()}
            </text>
            {/* Progress bar track */}
            <rect x={16} y={30} width={816} height={12} rx={6} fill={pal.frame} opacity="0.3" />
            {/* Hammer segment */}
            <rect
              x={16}
              y={30}
              width={Math.max(6, hammerRatio * 816)}
              height={12}
              rx={6}
              fill={pal.brassDark}
            />
            {/* Matched segment */}
            <rect
              x={16 + hammerRatio * 816}
              y={30}
              width={Math.max(0, (targetRatio - hammerRatio) * 816)}
              height={12}
              rx={6}
              fill={pal.brass}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
