/**
 * Currency code to symbol mapping
 * Maps ISO 4217 currency codes to their display symbols
 */
export const CURRENCY_SYMBOLS: Record<string, string> = {
	KZT: '₸', // Kazakhstani Tenge
	USD: '$', // US Dollar
	EUR: '€', // Euro
	GBP: '£', // British Pound
	RUB: '₽', // Russian Ruble
	CNY: '¥', // Chinese Yuan
	JPY: '¥', // Japanese Yen
	INR: '₹', // Indian Rupee
	KRW: '₩', // South Korean Won
	TRY: '₺', // Turkish Lira
	AED: 'د.إ', // UAE Dirham
	SAR: '﷼', // Saudi Riyal
	// Add more currencies as needed
};

/**
 * Get currency symbol from currency code
 * @param currencyCode - ISO 4217 currency code (e.g., "KZT", "USD")
 * @returns Currency symbol (e.g., "₸", "$") or the code itself if not found
 */
export const getCurrencySymbol = (currencyCode: string | null | undefined): string => {
	if (!currencyCode) {
		return CURRENCY_SYMBOLS.KZT || '₸'; // Default to KZT
	}

	const code = currencyCode.toUpperCase();
	return CURRENCY_SYMBOLS[code] || code; // Return code if symbol not found
};
