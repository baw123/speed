'use client';

// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.
import * as stylex from '@stylexjs/stylex';
import { use } from 'react';
import { DownloadContext, UploadContext, usePhase } from '@/context/speedtest';

const styles = stylex.create({
  img: {
    display: 'block',
    width: { default: '100%', '@media (min-width: 901px)': 'auto' },
    maxHeight: { default: null, '@media (min-width: 901px)': 'max(320px, calc(100svh - 130px))' },
    maxWidth: { default: 640, '@media (max-width: 760px)': 290, '@media (min-width: 901px)': '100%' },
    height: 'auto',
    marginInline: 'auto',
    transitionProperty: { default: 'opacity', '@media (prefers-reduced-motion: reduce)': 'none' },
    transitionDuration: '600ms'
  }
});

/** The screen light: 1 Mbps is barely lit, 1000 Mbps is full, on a log scale. */
export function Figure() {
  const phase = usePhase();
  const download = use(DownloadContext).speed;
  const upload = use(UploadContext).speed;
  const speed = phase === 'upload' ? upload : phase === 'idle' || phase === 'latency' ? null : download;
  const level = speed == null ? 0 : Math.min(1, Math.max(0, Math.log10(Math.max(speed, 1)) / 3));

  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, one local file
    <img
      src="/figure.webp"
      width={800}
      height={890}
      alt="A lone figure lit by a phone screen"
      style={{ opacity: speed == null ? 0.45 : 0.4 + level * 0.6 }}
      {...stylex.props(styles.img)}
    />
  );
}
