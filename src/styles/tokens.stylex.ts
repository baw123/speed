// Modified for inshadow (2026-12): illustration theme. Original: speed.skk.moe by Sukka, Apache-2.0.
import * as stylex from '@stylexjs/stylex';

// Dark only, matching the speed-inshadow reference: a near-black base, ink that recedes through
// discrete steps rather than opacity, and a gold reserved for the upload direction.
export const colors = stylex.defineVars({
  surface: '#000000',
  raised: '#111111',
  // Lit is the brightest ink, used for headline figures and the active toggle.
  lit: '#f2f2f2',
  ink: '#cfcfcf',
  inkMuted: '#8a8a8a',
  inkFaint: '#555555',
  line: '#1c1c1c',
  // Hairlines between toggles and the screenshot underline sit one step above the base line.
  mid: '#333333',
  control: 'rgba(255, 255, 255, 0.07)',
  gold: '#ffffff',
  download: '#e0e0e0',
  upload: '#9a9a9a'
});

export const fonts = stylex.defineVars({
  // The page is set entirely in Cormorant Garamond Light, including the italic tagline.
  sans: 'var(--font-hand), cursive',
  condensed: 'var(--font-hand), cursive'
});
