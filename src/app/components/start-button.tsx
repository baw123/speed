'use client';
// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.

import * as stylex from '@stylexjs/stylex';
import { useMode, usePhase, useRunning } from '@/context/speedtest';
import { useGeo } from '@/hooks/use-geo';
import { useSpeedtestControls } from '@/hooks/use-speedtest';
import { useTarget } from '@/hooks/use-target';
import type { Target } from '@/lib/targets';

const styles = stylex.create({
  go: {
    minWidth: 160,
    paddingBlock: 12,
    paddingInline: 32,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: { default: '#777', ':hover': '#fff' },
    backgroundColor: 'transparent',
    color: '#f2f2f2',
    fontFamily: 'inherit',
    fontSize: 20,
    cursor: { default: 'pointer', ':disabled': 'default' },
    opacity: { default: 1, ':disabled': 0.4 }
  }
});

interface StartButtonProps {
  targets: readonly Target[]
}

/** Starts the test, stops it, and starts again once done. */
export function StartButton({ targets }: StartButtonProps) {
  const phase = usePhase();
  const running = useRunning();
  const { isLoading: locating } = useGeo();
  const target = useTarget(targets);
  const { start, stop } = useSpeedtestControls(useMode(), target);

  return (
    <button
      type="button"
      disabled={locating}
      onClick={running ? stop : start}
      aria-label={running ? 'Stop speed test' : phase === 'done' ? 'Test again' : 'Start speed test'}
      title={running ? 'Stop' : phase === 'done' ? 'Test again' : 'Start test'}
      data-screenshot="hide"
      {...stylex.props(styles.go)}
    >
      {running ? 'Stop' : phase === 'done' ? 'Again' : 'Start'}
    </button>
  );
}
