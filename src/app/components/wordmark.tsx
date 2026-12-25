// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.
import * as stylex from '@stylexjs/stylex';
import { colors } from '../../styles/tokens.stylex';

const styles = stylex.create({
  brand: { fontSize: 22, letterSpacing: '0.1em', color: colors.inkMuted }
});

export function Wordmark() {
  return <div {...stylex.props(styles.brand)}>speed.inshadow.uk</div>;
}
