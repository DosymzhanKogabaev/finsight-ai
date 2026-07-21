import { createTheme as createMuiTheme, responsiveFontSizes } from '@mui/material/styles';
import type { ThemeMode } from './theme';

/**
 * "Aperture" skin — Manrope, soft depth, gradient AI glow.
 * Reuses the Classic theme's primary/secondary/background/text/semantic
 * tokens so data-viz colors (chartColors) stay consistent between skins;
 * only typography, shape, elevation, and the gradient glow recipe differ.
 */
export const createApertureTheme = (mode: ThemeMode) => {
	const primaryMain = mode === 'dark' ? '#3B82F6' : '#2563EB';
	const primaryDark = mode === 'dark' ? '#2563EB' : '#1E40AF';
	const secondaryMain = '#6366F1';
	const secondaryDark = '#4F46E5';
	// Primary and secondary sit close in hue (blue vs. indigo) — too close to
	// read as a gradient. This accent is the deliberately-purple stop used for
	// the "AI glow" gradient (cards, progress bars) so it reads as a visible
	// two-tone effect instead of a flat blend.
	const gradientAccent = '#8B5CF6';

	return responsiveFontSizes(
		createMuiTheme({
			palette: {
				mode: mode,
				primary: {
					main: primaryMain,
					light: mode === 'dark' ? '#60A5FA' : '#3B82F6',
					dark: primaryDark,
					contrastText: '#FFFFFF',
				},
				secondary: {
					main: secondaryMain,
					light: '#818CF8',
					dark: secondaryDark,
					contrastText: '#FFFFFF',
				},
				background: {
					default: mode === 'dark' ? '#0B0F19' : '#F9FAFB',
					paper: mode === 'dark' ? '#111827' : '#FFFFFF',
				},
				text: {
					primary: mode === 'dark' ? '#F9FAFB' : '#111827',
					secondary: mode === 'dark' ? '#D1D5DB' : '#4B5563',
					disabled: mode === 'dark' ? '#6B7280' : '#9CA3AF',
				},
				error: {
					main: mode === 'dark' ? '#EF4444' : '#DC2626',
					light: mode === 'dark' ? '#F87171' : '#EF4444',
					dark: mode === 'dark' ? '#DC2626' : '#B91C1C',
				},
				warning: {
					main: mode === 'dark' ? '#F59E0B' : '#D97706',
					light: mode === 'dark' ? '#FCD34D' : '#F59E0B',
					dark: mode === 'dark' ? '#D97706' : '#B45309',
				},
				success: {
					main: mode === 'dark' ? '#22C55E' : '#16A34A',
					light: mode === 'dark' ? '#4ADE80' : '#22C55E',
					dark: mode === 'dark' ? '#16A34A' : '#15803D',
				},
				info: {
					main: mode === 'dark' ? '#38BDF8' : '#0284C7',
					light: mode === 'dark' ? '#7DD3FC' : '#38BDF8',
					dark: mode === 'dark' ? '#0EA5E9' : '#0369A1',
				},
				divider: mode === 'dark' ? '#1F2937' : '#E5E7EB',
			},
			typography: {
				// Every variant's weight is bumped +200 over Classic/MUI-default
				// (capped at 800 — Manrope's heaviest available weight; index.html
				// only loads 400/500/600/700/800, so anything above 800 would just
				// silently clamp back down to 800 anyway).
				fontFamily: ['Manrope', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'].join(','),
				h1: {
					fontWeight: 800,
					fontSize: '2rem',
				},
				h2: {
					fontWeight: 800,
					fontSize: '1.75rem',
				},
				h3: {
					fontWeight: 800,
					fontSize: '1.5rem',
				},
				h4: {
					fontWeight: 800,
					fontSize: '1.25rem',
				},
				h5: {
					fontWeight: 800,
					fontSize: '1rem',
				},
				h6: {
					fontWeight: 700,
					fontSize: '0.875rem',
				},
				subtitle1: {
					fontWeight: 600,
				},
				subtitle2: {
					fontWeight: 700,
				},
				body1: {
					fontWeight: 600,
				},
				body2: {
					fontWeight: 600,
				},
				body4: {
					fontWeight: 600,
					fontSize: '0.75rem',
				},
				button: {
					fontWeight: 700,
				},
				caption: {
					fontWeight: 600,
				},
				overline: {
					fontWeight: 600,
				},
			},
			shape: {
				borderRadius: 16,
			},
			custom: {
				gradientGlow: {
					backgroundImage: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${gradientAccent})`,
					color: '#FFFFFF',
					border: 'none',
				},
				gradientAccent,
				tintedAvatars: true,
			},
			components: {
				MuiCssBaseline: {
					styleOverrides: {
						body: {
							backgroundColor: mode === 'dark' ? '#0B0F19' : '#F9FAFB',
							color: mode === 'dark' ? '#F9FAFB' : '#111827',
						},
					},
				},
				MuiButton: {
					styleOverrides: {
						root: {
							textTransform: 'none',
							fontWeight: 800,
							borderRadius: 12,
							boxShadow: 'none',
							'&:hover': {
								boxShadow: '0 4px 14px rgba(37, 99, 235, 0.25)',
							},
						},
					},
					variants: [
						{
							props: { variant: 'contained', color: 'primary' },
							style: {
								backgroundImage: `linear-gradient(135deg, ${primaryMain}, ${secondaryMain})`,
								color: '#FFFFFF',
								'&:hover': {
									backgroundImage: `linear-gradient(135deg, ${primaryDark}, ${secondaryDark})`,
									boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
								},
							},
						},
					],
				},
				MuiTextField: {
					defaultProps: {
						variant: 'filled',
					},
				},
				MuiFilledInput: {
					styleOverrides: {
						root: {
							borderRadius: 12,
							backgroundColor: mode === 'dark' ? '#1F2937' : '#F3F4F6',
							'&:before': {
								display: 'none',
							},
							'&:after': {
								display: 'none',
							},
							'&:hover': {
								backgroundColor: mode === 'dark' ? '#263140' : '#E5E7EB',
							},
							'&.Mui-focused': {
								backgroundColor: mode === 'dark' ? '#1F2937' : '#F3F4F6',
							},
							'&.MuiFilledInput-multiline': {
								paddingTop: 0,
								paddingBottom: 0,
								paddingLeft: '12px',
								paddingRight: '12px',
							},
						},
						input: {
							paddingTop: '16.5px',
							paddingBottom: '16.5px',
						},
					},
				},
				MuiInputAdornment: {
					styleOverrides: {
						root: {
							'&.MuiInputAdornment-positionStart': {
								marginTop: '0 !important',
							},
						},
					},
				},
				MuiDialogActions: {
					styleOverrides: {
						root: {
							// MUI's default DialogActions rule adds marginLeft to every
							// child after the first, assuming a horizontal row layout.
							// Aperture stacks actions in a column, so that horizontal
							// margin needs to be neutralized — spacing is handled by `gap` instead.
							'& > :not(style) ~ :not(style)': {
								marginLeft: 0,
							},
						},
					},
				},
				MuiPaper: {
					styleOverrides: {
						root: {
							backgroundImage: 'none',
							backgroundColor: mode === 'dark' ? '#111827' : '#FFFFFF',
							color: mode === 'dark' ? '#F9FAFB' : '#111827',
						},
					},
				},
				MuiCard: {
					styleOverrides: {
						root: {
							borderRadius: 16,
							border: 'none',
							backgroundColor: mode === 'dark' ? '#111827' : '#FFFFFF',
							color: mode === 'dark' ? '#F9FAFB' : '#111827',
							boxShadow:
								mode === 'dark' ? '0 4px 20px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(15, 23, 42, 0.06)',
						},
					},
				},
				MuiCardContent: {
					styleOverrides: {
						root: {
							padding: '16px',
							'&:last-child': {
								paddingBottom: '16px',
							},
						},
					},
				},
				MuiDivider: {
					styleOverrides: {
						root: {
							borderColor: mode === 'dark' ? '#1F2937' : '#E5E7EB',
						},
					},
				},
				MuiAppBar: {
					styleOverrides: {
						root: {
							backgroundColor: mode === 'dark' ? '#111827' : '#FFFFFF',
							color: mode === 'dark' ? '#F9FAFB' : '#111827',
						},
					},
				},
				MuiChip: {
					styleOverrides: {
						root: {
							borderRadius: 999,
							fontWeight: 700,
						},
					},
				},
				MuiInputBase: {
					styleOverrides: {
						input: {
							'&::-webkit-calendar-picker-indicator': {
								filter: mode === 'dark' ? 'invert(1)' : 'none',
							},
						},
					},
				},
				MuiSwitch: {
					styleOverrides: {
						root: {
							width: 44,
							height: 26,
							padding: 0,
						},
						switchBase: {
							padding: 2,
							'&.Mui-checked': {
								transform: 'translateX(18px)',
								color: '#FFFFFF',
								'& + .MuiSwitch-track': {
									opacity: 1,
									backgroundColor: primaryMain,
								},
							},
						},
						thumb: {
							width: 22,
							height: 22,
							boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
						},
						track: {
							borderRadius: 13,
							opacity: 1,
							backgroundColor: mode === 'dark' ? '#374151' : '#D1D5DB',
						},
					},
				},
			},
		}),
	);
};
