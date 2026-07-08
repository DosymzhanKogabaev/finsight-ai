export type AppLanguage = 'en' | 'ru' | 'kk';

const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['en', 'ru', 'kk'];

/**
 * Reads the app language from the Accept-Language header the frontend already
 * sends on every request (ApiClient always attaches i18n.language). Falls back
 * to 'en' for missing/unsupported values.
 */
export function parseRequestLanguage(request: Request): AppLanguage {
	const header = request.headers.get('Accept-Language');
	if (!header) return 'en';

	const primary = header.split(',')[0]?.trim().split('-')[0]?.toLowerCase();
	return (SUPPORTED_LANGUAGES as readonly string[]).includes(primary ?? '') ? (primary as AppLanguage) : 'en';
}

/**
 * Default (system) categories store `name` as a JSON blob keyed by locale,
 * e.g. {"en": "Food & Dining", "ru": "...", "kk": "..."}. User-owned
 * categories (including per-goal goal_contribution categories) always keep a
 * plain string, since user-entered text is never auto-translated.
 */
export function resolveCategoryName(rawName: string, categoryUserId: number | null, language: AppLanguage): string {
	if (categoryUserId !== null) {
		return rawName;
	}

	try {
		const names = JSON.parse(rawName) as Record<string, string>;
		return names[language] ?? names.en ?? Object.values(names)[0] ?? rawName;
	} catch {
		// Defensive: a system category that hasn't been migrated to JSON yet.
		return rawName;
	}
}
