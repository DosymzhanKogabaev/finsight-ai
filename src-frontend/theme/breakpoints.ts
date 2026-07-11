/**
 * App-specific pixel breakpoints, for use with `useMediaQuery` in JS.
 *
 * The app's root column is capped at `--xs` (448px, defined in index.css)
 * regardless of the actual browser viewport, so MUI's viewport-driven
 * breakpoints (theme.breakpoints.down('sm') etc., based on typical device
 * classes) don't reflect the rendered width here — a wide desktop window
 * renders the same 448px-wide column as a 448px-wide phone. These constants
 * are tuned to real content-fit thresholds inside that column instead.
 *
 * `window.matchMedia` (and therefore MUI's `useMediaQuery`) can't consume CSS
 * custom properties directly — media feature values must be static — so this
 * mirrors `--xxs` from index.css as a plain number. Keep both in sync if this
 * value ever changes.
 */
export const XXS_BREAKPOINT_PX = 420;
