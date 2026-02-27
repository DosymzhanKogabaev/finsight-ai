export interface PresetColor {
	value: string;
	label: string;
}

export const CATEGORY_PRESET_COLORS: PresetColor[] = [
	// Red (row 1 — lightest → darkest)
	{ value: '#FECACA', label: 'Red 200' },
	{ value: '#FCA5A5', label: 'Red 300' },
	{ value: '#F87171', label: 'Red 400' },
	{ value: '#EF4444', label: 'Red 500' },
	{ value: '#DC2626', label: 'Red 600' },
	{ value: '#B91C1C', label: 'Red 700' },

	// Orange (row 2)
	{ value: '#FED7AA', label: 'Orange 200' },
	{ value: '#FDBA74', label: 'Orange 300' },
	{ value: '#FB923C', label: 'Orange 400' },
	{ value: '#F97316', label: 'Orange 500' },
	{ value: '#EA580C', label: 'Orange 600' },
	{ value: '#C2410C', label: 'Orange 700' },

	// Amber (row 3)
	{ value: '#FDE68A', label: 'Amber 200' },
	{ value: '#FCD34D', label: 'Amber 300' },
	{ value: '#FBBF24', label: 'Amber 400' },
	{ value: '#F59E0B', label: 'Amber 500' },
	{ value: '#D97706', label: 'Amber 600' },
	{ value: '#B45309', label: 'Amber 700' },

	// Green (row 4)
	{ value: '#BBF7D0', label: 'Green 200' },
	{ value: '#86EFAC', label: 'Green 300' },
	{ value: '#4ADE80', label: 'Green 400' },
	{ value: '#22C55E', label: 'Green 500' },
	{ value: '#16A34A', label: 'Green 600' },
	{ value: '#15803D', label: 'Green 700' },

	// Teal (row 5)
	{ value: '#99F6E4', label: 'Teal 200' },
	{ value: '#5EEAD4', label: 'Teal 300' },
	{ value: '#2DD4BF', label: 'Teal 400' },
	{ value: '#14B8A6', label: 'Teal 500' },
	{ value: '#0D9488', label: 'Teal 600' },
	{ value: '#0F766E', label: 'Teal 700' },

	// Blue (row 6)
	{ value: '#BFDBFE', label: 'Blue 200' },
	{ value: '#93C5FD', label: 'Blue 300' },
	{ value: '#60A5FA', label: 'Blue 400' },
	{ value: '#3B82F6', label: 'Blue 500' },
	{ value: '#2563EB', label: 'Blue 600' },
	{ value: '#1D4ED8', label: 'Blue 700' },

	// Purple (row 7)
	{ value: '#E9D5FF', label: 'Purple 200' },
	{ value: '#D8B4FE', label: 'Purple 300' },
	{ value: '#C084FC', label: 'Purple 400' },
	{ value: '#A855F7', label: 'Purple 500' },
	{ value: '#9333EA', label: 'Purple 600' },
	{ value: '#7E22CE', label: 'Purple 700' },

	// Pink (row 8)
	{ value: '#FBCFE8', label: 'Pink 200' },
	{ value: '#F9A8D4', label: 'Pink 300' },
	{ value: '#F472B6', label: 'Pink 400' },
	{ value: '#EC4899', label: 'Pink 500' },
	{ value: '#DB2777', label: 'Pink 600' },
	{ value: '#BE185D', label: 'Pink 700' },

	// Gray (row 9)
	{ value: '#E2E8F0', label: 'Gray 200' },
	{ value: '#CBD5E1', label: 'Gray 300' },
	{ value: '#94A3B8', label: 'Gray 400' },
	{ value: '#64748B', label: 'Gray 500' },
	{ value: '#475569', label: 'Gray 600' },
	{ value: '#334155', label: 'Gray 700' },
];

export const DEFAULT_CATEGORY_COLOR = CATEGORY_PRESET_COLORS[7].value; // Blue
