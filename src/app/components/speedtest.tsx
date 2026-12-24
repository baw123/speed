'use client';
// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.

import * as stylex from '@stylexjs/stylex';
import { use, useEffect, useState } from 'react';
import { Figure } from './figure';
import { ComposeContextProvider } from 'foxact/compose-context-provider';
import { Connections } from './connections';
import { DirectionSection } from './direction-section';
import { GeoValue } from './geo-value';
import { ScreenshotButton } from './screenshot-button';
import { SpeedReadout, SpeedTrend } from './speed-readout';
import { CapturingProvider, ChoiceProvider, DownloadContext, DownloadProvider, JitterProvider, LatencyProvider, ModeProvider, PhaseProvider, RedactedProvider, RootProvider, UploadProvider, useCapturing, usePhase } from '@/context/speedtest';
import { SpeedtestRoot } from './speedtest-root';
import { StartButton } from './start-button';
import { StatValue } from './stat-value';
import type { StatKey } from './stat-value';
import { Wordmark } from './wordmark';
import { colors } from '../../styles/tokens.stylex';
import type { Target } from '@/lib/targets';

const styles = stylex.create({
  layout: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 5fr) minmax(0, 6fr)', '@media (max-width: 900px)': 'minmax(0, 1fr)' },
    columnGap: 64,
    alignItems: 'center'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: 'max(20px, 3vh)'
  },
  actions: { display: 'inline-flex', gap: 20 },
  buttonRow: { paddingTop: 20, paddingBottom: 8 },
  hint: {
    fontSize: 'clamp(24px, 2.6vw, 36px)',
    color: colors.lit,
    minHeight: '1.4em',
    paddingTop: 24
  },
  stamp: { fontSize: 14, color: colors.inkMuted, minHeight: '1.6em' },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: { default: 64, '@media (max-width: 760px)': 40 },
    rowGap: { default: 28, '@media (max-width: 760px)': 24 },
    alignItems: 'flex-end',
    paddingTop: 28,
    paddingBottom: 8
  },
  lab: {
    fontSize: 11,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 8,
    whiteSpace: 'nowrap'
  },
  // Flex items must keep their natural width; an overfull row wraps to the next line
  // instead of squeezing a label or value onto two lines.
  item: { flexShrink: 0 },
  res: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) minmax(0, 1fr)', '@media (max-width: 760px)': 'minmax(0, 1fr)' },
    columnGap: 40,
    rowGap: { default: 0, '@media (max-width: 760px)': 44 },
    paddingTop: { default: 56, '@media (max-width: 760px)': 40 }
  },
  downloadLab: {
    '::before': { content: '"↓ "' }
  },
  uploadLab: {
    '::before': { content: '"↑ "', color: colors.gold }
  },
  sub: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: { default: 32, '@media (max-width: 760px)': 24 },
    rowGap: { default: 24, '@media (max-width: 760px)': 28 },
    paddingTop: { default: 48, '@media (max-width: 760px)': 36 },
    paddingBottom: { default: 40, '@media (max-width: 760px)': 32 }
  },
  info: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors.line,
    paddingTop: 36,
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: { default: 64, '@media (max-width: 760px)': 24 },
    rowGap: 28,
    alignItems: 'flex-end'
  },
  footer: {
    marginTop: { default: 64, '@media (max-width: 760px)': 48 },
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors.line,
    paddingTop: 24,
    paddingBottom: 48,
    fontSize: 11,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: colors.inkFaint,
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8
  },
  footerLink: {
    color: colors.inkMuted,
    textDecorationLine: 'none',
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: colors.mid
  },
  // The footer is dropped while capturing, so the screenshot ends after the info row.
  footerHidden: { display: 'none' },
  // Two action buttons stacked in the top-right corner on desktop; only Screenshot on mobile,
  // where Screenshot triggers the system share sheet (or a plain download as fallback).
  saveHideMobile: { display: { default: 'inline-flex', '@media (max-width: 760px)': 'none' } }
});

/** One `createContextState` per concern, so a leaf re-renders only for the state it reads. */
const contexts = [
  <PhaseProvider key="phase" />,
  <LatencyProvider key="latency" />,
  <JitterProvider key="jitter" />,
  <DownloadProvider key="download" />,
  <UploadProvider key="upload" />,
  <ModeProvider key="mode" />,
  <ChoiceProvider key="choice" />,
  <RedactedProvider key="redacted" />,
  <CapturingProvider key="capturing" />,
  <RootProvider key="root" />
];

interface SpeedtestProps {
  targets: readonly Target[]
}

function Header() {
  return (
    <header {...stylex.props(styles.header)}>
      <Wordmark />
      <div data-screenshot="hide" {...stylex.props(styles.actions)}>
        <ScreenshotButton relative>Screenshot</ScreenshotButton>
        <span {...stylex.props(styles.saveHideMobile)}>
          <ScreenshotButton relative alwaysSave>Save</ScreenshotButton>
        </span>
      </div>
    </header>
  );
}

/** The static layout; every live value is a small client leaf reading the provider. */
export function Speedtest({ targets }: SpeedtestProps) {
  return (
    <ComposeContextProvider contexts={contexts}>
      <SpeedtestRoot>
        <Header />
        <div {...stylex.props(styles.layout)}>
        <Figure />
        <div>
        <Hint />
        <ButtonRow targets={targets} />


        <div {...stylex.props(styles.row)}>
          <div {...stylex.props(styles.item)}>
            <div {...stylex.props(styles.lab)}>Connections</div>
            <Connections />
          </div>
          <Stat label="Latency" stat="latency" />
          <Stat label="Jitter" stat="jitter" />
        </div>

        <section {...stylex.props(styles.res)}>
          <Direction label="Download" tone="download" targets={targets} />
          <Direction label="Upload" tone="upload" targets={targets} />
        </section>

        <div {...stylex.props(styles.sub)}>
          <Stat label="Download latency" stat="downloadLatency" size="sub" />
          <Stat label="Downloaded" stat="downloaded" size="sub" />
          <Stat label="Upload latency" stat="uploadLatency" size="sub" />
          <Stat label="Uploaded" stat="uploaded" size="sub" />
        </div>

        <dl {...stylex.props(styles.info)}>
          <Info label="IP address" field="ip" hiddenSlot="HIDDEN" />
          <Info label="Location" field="location" />
          <Info label="Provider" field="isp" hiddenSlot="HIDDEN" />
        </dl>

        </div>
        </div>

        <Footer />
      </SpeedtestRoot>
    </ComposeContextProvider>
  );
}

/** The finished stamp reads "speed.inshadow.uk · 27 Oct 2026, 14:32". */
const stampFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

/** Removed from the layout while capturing, so the image has no blank strip at the bottom. */
function ButtonRow({ targets }: SpeedtestProps) {
  const capturing = useCapturing();
  return (
    <div data-screenshot="hide" {...stylex.props(styles.buttonRow, capturing && styles.footerHidden)}>
      <StartButton targets={targets} />
    </div>
  );
}

/** The line above the figures follows the run; a finished run is stamped for screenshots. */
function Hint() {
  const phase = usePhase();
  const speed = use(DownloadContext).speed;
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  useEffect(() => {
    if (phase === 'done') setFinishedAt(Date.now());
    if (phase === 'idle') setFinishedAt(null);
  }, [phase]);

  let line = 'How far is the reply?';
  if (phase === 'done') {
    line = speed == null ? 'No signal. Just the shadow.' : 'Everything arrived.';
  } else if (phase !== 'idle') {
    line = speed != null && speed < 10 ? 'It’s taking its time.' : 'Waiting for it to arrive…';
  }

  return (
    <>
      <p {...stylex.props(styles.hint)}>{line}</p>
      <p {...stylex.props(styles.stamp)}>
        {phase === 'done' && finishedAt !== null
          ? `Still no new messages. · speed.inshadow.uk · ${stampFormat.format(finishedAt)}`
          : 'Speed, in the quiet.'}
      </p>
    </>
  );
}

/** Site credits; hidden during capture so the screenshot stops at the info row. */
function Footer() {
  const capturing = useCapturing();
  return (
    <footer data-screenshot="hide" {...stylex.props(styles.footer, capturing && styles.footerHidden)}>
      <span>
        &copy; 2026
        {' '}
        <a href="https://inshadow.uk" {...stylex.props(styles.footerLink)}>inshadow.uk</a>
      </span>
      <span>
        Based on
        {' '}
        <a href="https://speed.skk.moe" target="_blank" rel="noopener noreferrer" {...stylex.props(styles.footerLink)}>speed.skk.moe</a>
        {' '}
        by Sukka
      </span>
    </footer>
  );
}

interface DirectionProps {
  label: string,
  tone: 'download' | 'upload',
  targets: readonly Target[]
}

function Direction({ label, tone, targets }: DirectionProps) {
  // DirectionSection still gates the upload block when the region has no upload endpoint.
  return (
    <DirectionSection direction={tone} targets={targets}>
      <div {...stylex.props(styles.lab, tone === 'download' ? styles.downloadLab : styles.uploadLab)}>{label}</div>
      <SpeedReadout direction={tone} />
      <SpeedTrend direction={tone} />
    </DirectionSection>
  );
}

interface StatProps {
  label: string,
  stat: StatKey,
  size?: 'row' | 'sub'
}

function Stat({ label, stat, size }: StatProps) {
  return (
    <div {...stylex.props(styles.item)}>
      <dt {...stylex.props(styles.lab)}>{label}</dt>
      <StatValue stat={stat} size={size} />
    </div>
  );
}

function Info({ label, ...value }: { label: string } & React.ComponentProps<typeof GeoValue>) {
  return (
    <div {...stylex.props(styles.item)}>
      <dt {...stylex.props(styles.lab)}>{label}</dt>
      <GeoValue {...value} />
    </div>
  );
}
