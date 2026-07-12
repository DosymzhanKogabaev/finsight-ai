type DateInput = Date | number; // number = unix seconds

const toDate = (input: DateInput): Date => (input instanceof Date ? input : new Date(input * 1000));

/** "January 2026" (style: 'long', default) or "Jan 2026" (style: 'short') */
export const formatMonthYear = (input: DateInput, style: 'short' | 'long' = 'long'): string =>
	toDate(input).toLocaleDateString('en', { month: style, year: 'numeric' });

/** "Jan 5, 2026" */
export const formatShortDate = (input: DateInput): string =>
	toDate(input).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });

/** "Jan 5" (no year) */
export const formatMonthDay = (input: DateInput): string =>
	toDate(input).toLocaleDateString('en', { month: 'short', day: 'numeric' });
