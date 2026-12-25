'use client';
// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.

import * as stylex from '@stylexjs/stylex';
import { use, useEffect, useState } from 'react';
import { prettyBandwidth } from 'xbits';
import { splitUnit } from '@/lib/split-unit';
import { Figure } from './figure';
import { ComposeContextProvider } from 'foxact/compose-context-provider';
import { Connections } from './connections';
import { DirectionSection } from './direction-section';
import { GeoValue } from './geo-value';
import { ScreenshotButton } from './screenshot-button';
import { SpeedReadout, SpeedTrend } from './speed-readout';
import { CapturingProvider, ChoiceProvider, DownloadContext, DownloadProvider, JitterProvider, LatencyProvider, ModeProvider, PhaseProvider, RedactedProvider, RootProvider, UploadContext, UploadProvider, useCapturing, usePhase } from '@/context/speedtest';
import { SpeedtestRoot } from './speedtest-root';
import { StartButton } from './start-button';
import { StatValue } from './stat-value';
import type { StatKey } from './stat-value';
import { Wordmark } from './wordmark';
import { colors } from '../../styles/tokens.stylex';
import type { Target } from '@/lib/targets';

const styles = stylex.create({
  desktopOnly: { display: { default: null, '@media (max-width: 760px)': 'none' } },
  phone: { display: { default: 'none', '@media (max-width: 760px)': 'block' }, textAlign: 'center' },
  phoneDetailsHidden: { display: { default: null, '@media (max-width: 760px)': 'none' } },
  phoneUnit: { fontSize: 16, color: colors.inkMuted },
  trio: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', paddingTop: 28 },
  trioValue: { fontSize: 24, color: colors.lit },
  quiet: { fontSize: 16, color: colors.inkMuted, paddingTop: 32 },
  credit: { fontSize: 11, color: colors.inkMuted, paddingTop: 10, paddingBottom: 16 },
  top: {
    display: { default: 'flex', '@media (max-width: 760px)': 'none' },
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: 16
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 5fr) minmax(0, 6fr)', '@media (max-width: 900px)': 'minmax(0, 1fr)' },
    columnGap: { default: 64, '@media (min-width: 901px)': 40 },
    alignItems: 'center'
  },
  header: {
    display: 'flex',
    justifyContent: { default: 'space-between', '@media (max-width: 760px)': 'center' },
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 16,
    paddingTop: { default: 'max(20px, 3vh)', '@media (min-width: 901px)': 14 }
  },
  actions: { display: 'inline-flex', gap: 20 },
  buttonRow: { paddingTop: { default: 20, '@media (min-width: 901px)': 0 }, paddingBottom: { default: 8, '@media (min-width: 901px)': 0 } },
  hint: {
    fontSize: { default: 'clamp(24px, 2.6vw, 36px)', '@media (min-width: 901px)': 28 },
    color: colors.lit,
    minHeight: '1.4em',
    paddingTop: { default: 24, '@media (min-width: 901px)': 0 }
  },
  stamp: { fontSize: { default: 14, '@media (min-width: 901px)': 12 }, color: colors.inkMuted, minHeight: '1.6em' },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: { default: 64, '@media (max-width: 760px)': 40 },
    rowGap: { default: 28, '@media (max-width: 760px)': 24 },
    alignItems: 'flex-end',
    paddingTop: { default: 28, '@media (min-width: 901px)': 14 },
    paddingBottom: { default: 8, '@media (min-width: 901px)': 0 }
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
    display: { default: 'grid', '@media (max-width: 760px)': 'none' },
    gridTemplateColumns: { default: 'minmax(0, 1fr) minmax(0, 1fr)', '@media (max-width: 760px)': 'minmax(0, 1fr)' },
    columnGap: { default: 40, '@media (min-width: 901px)': 32 },
    rowGap: { default: 0, '@media (max-width: 760px)': 44 },
    paddingTop: { default: 56, '@media (max-width: 760px)': 40, '@media (min-width: 901px)': 18 }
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
    paddingTop: { default: 48, '@media (max-width: 760px)': 36, '@media (min-width: 901px)': 18 },
    paddingBottom: { default: 40, '@media (max-width: 760px)': 32, '@media (min-width: 901px)': 14 }
  },
  info: {
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors.line,
    paddingTop: { default: 36, '@media (min-width: 901px)': 14 },
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: { default: 64, '@media (max-width: 760px)': 24 },
    rowGap: 28,
    alignItems: 'flex-end'
  },
  footer: {
    marginTop: { default: 64, '@media (max-width: 760px)': 48, '@media (min-width: 901px)': 12 },
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: colors.line,
    paddingTop: { default: 24, '@media (min-width: 901px)': 10 },
    paddingBottom: { default: 48, '@media (min-width: 901px)': 10 },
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
        <PhoneView targets={targets} />
        <Details>
        <div {...stylex.props(styles.top)}>
          <Hint />
          <ButtonRow targets={targets} />
        </div>

        <div {...stylex.props(styles.row)}>
          <div {...stylex.props(styles.item)}>
            <div {...stylex.props(styles.lab)}>Connections</div>
            <Connections />
          </div>
          <div {...stylex.props(styles.desktopOnly)}><Stat label="Latency" stat="latency" /></div>
          <div {...stylex.props(styles.desktopOnly)}><Stat label="Jitter" stat="jitter" /></div>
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
        </Details>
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

/** The line above the figures follows the run; a finished run is stamped. */
function useRunText() {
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
  const stamp = phase === 'done' && finishedAt !== null ? stampFormat.format(finishedAt) : null;
  return { phase, line, stamp };
}

function Hint() {
  const { line, stamp } = useRunText();
  return (
    <div>
      <p {...stylex.props(styles.hint)}>{line}</p>
      <p {...stylex.props(styles.stamp)}>{stamp === null ? 'Speed, in the quiet.' : `Still no new messages. · ${stamp}`}</p>
    </div>
  );
}

/** On a phone, one screen: the figure, one big number, three small ones. This is also what gets saved. */
function PhoneView({ targets }: SpeedtestProps) {
  const { phase, line, stamp } = useRunText();
  const capturing = useCapturing();
  const upload = use(UploadContext).speed;
  const direction = phase === 'upload' ? 'upload' : 'download';
  const up = upload == null ? null : splitUnit(prettyBandwidth(upload * 1e6, { locale: 'en-US', maximumFractionDigits: 1 }));
  return (
    <div {...stylex.props(styles.phone)}>
      <p {...stylex.props(styles.hint)}>{line}</p>
      <SpeedReadout direction={direction} />
      <p {...stylex.props(styles.phoneUnit)}>{direction}</p>
      {phase !== 'idle' && phase !== 'done' && <SpeedTrend direction={direction} />}
      <div data-screenshot="hide" {...stylex.props(styles.buttonRow, capturing && styles.footerHidden)}>
        <StartButton targets={targets} />
      </div>
      <dl {...stylex.props(styles.trio)}>
        <Stat label="Latency" stat="latency" />
        <Stat label="Jitter" stat="jitter" />
        <div>
          <dt {...stylex.props(styles.lab)}>Upload</dt>
          <dd {...stylex.props(styles.trioValue)}>
            {up?.value ?? '0'}
            {' '}
            <span {...stylex.props(styles.phoneUnit)}>{up?.unit ?? 'Mbps'}</span>
          </dd>
        </div>
      </dl>
      <p {...stylex.props(styles.quiet)}>{stamp === null ? 'Speed, in the quiet.' : 'Still no new messages.'}</p>
      <p {...stylex.props(styles.credit)}>
        based on speed.skk.moe by Sukka
        {stamp !== null && <><br />{stamp}</>}
      </p>
    </div>
  );
}

/** Everything else. On a phone it sits below the first screen and is left out of the saved image. */
function Details({ children }: { children: React.ReactNode }) {
  const capturing = useCapturing();
  return <div {...stylex.props(capturing && styles.phoneDetailsHidden)}>{children}</div>;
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
