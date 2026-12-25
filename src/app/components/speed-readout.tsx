'use client';
// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.

import * as stylex from '@stylexjs/stylex';
import { use } from 'react';
import { prettyBandwidth } from 'xbits';
import { DownloadContext, UploadContext, usePhase } from '@/context/speedtest';
import { splitUnit } from '@/lib/split-unit';
import { colors, fonts } from '../../styles/tokens.stylex';
import { TrendChart } from './trend-chart';
import { TREND_SAMPLES } from '@/hooks/use-speedtest';

const styles = stylex.create({
  // The figure is sized from its own column, so it can never push past the page.
  box: { containerType: 'inline-size', minWidth: 0 },
  value: {
    fontFamily: fonts.condensed,
    fontSize: { default: 'clamp(36px, 20cqw, 104px)', '@media (min-width: 901px)': 'clamp(36px, 16cqw, 72px)' },
    fontWeight: 300,
    lineHeight: 1,
    letterSpacing: '0',
    paddingBottom: { default: 28, '@media (min-width: 901px)': 10 },
    fontVariantNumeric: 'lining-nums tabular-nums',
    color: colors.lit
  },
  unit: {
    marginLeft: 14,
    fontFamily: fonts.sans,
    fontSize: { default: 'clamp(14px, 5.5cqw, 28px)', '@media (min-width: 901px)': 16 },
    fontWeight: 300,
    letterSpacing: '0.02em',
    color: colors.inkMuted
  },
  idle: { color: colors.inkFaint }
});

/** Headline speed of one direction: live while its phase runs, the result afterwards. */
export function SpeedReadout({ direction }: { direction: 'download' | 'upload' }) {
  const phase = usePhase();
  const { speed } = use(direction === 'download' ? DownloadContext : UploadContext);
  const figure = speed == null ? null : splitUnit(prettyBandwidth(speed * 1e6, { locale: 'en-US', minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const idle = phase === 'idle';
  return (
    <div {...stylex.props(styles.box)}>
    <p {...stylex.props(styles.value, idle && styles.idle)}>
      {figure?.value ?? '0'}
      <span {...stylex.props(styles.unit)}>{figure?.unit ?? 'Mbps'}</span>
    </p>
    </div>
  );
}

/** The full-width trend line under the hero. */
export function SpeedTrend({ direction }: { direction: 'download' | 'upload' }) {
  const { sustained, trend } = use(direction === 'download' ? DownloadContext : UploadContext);
  return (
    <TrendChart samples={trend} capacity={Math.max(trend.length, TREND_SAMPLES)} marker={sustained} markerLabel="Sustained" tone={direction} />
  );
}
