export type AppLanguage = 'en' | 'ru' | 'kk';

const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['en', 'ru', 'kk'];

/**
 * Narrows any locale-ish string to a supported app language, e.g. the
 * region-tagged `users.locale` values ("ru-RU" -> "ru"). Falls back to 'en'.
 * Used off the request path — e.g. emails, which are sent from cron jobs and
 * background work where there is no Accept-Language header to read.
 */
export function normalizeLanguage(locale: string | null | undefined): AppLanguage {
	const primary = locale?.trim().split('-')[0]?.toLowerCase();
	return (SUPPORTED_LANGUAGES as readonly string[]).includes(primary ?? '') ? (primary as AppLanguage) : 'en';
}

/**
 * Reads the app language from the Accept-Language header the frontend already
 * sends on every request (ApiClient always attaches i18n.language). Falls back
 * to 'en' for missing/unsupported values.
 */
export function parseRequestLanguage(request: Request): AppLanguage {
	return normalizeLanguage(request.headers.get('Accept-Language')?.split(',')[0]);
}

/**
 * Shared resolver for system-owned text stored as a JSON blob keyed by
 * locale, e.g. {"en": "Food & Dining", "ru": "...", "kk": "..."}. Falls back
 * to English, then whatever locale is present, then the raw value itself —
 * the last case covers content that predates JSON-blob localization (a
 * plain string that isn't valid JSON).
 */
export function resolveLocalizedText(rawValue: string, language: AppLanguage): string {
	try {
		const values = JSON.parse(rawValue) as Record<string, string>;
		return values[language] ?? values.en ?? Object.values(values)[0] ?? rawValue;
	} catch {
		return rawValue;
	}
}

/**
 * Default (system) categories store `name` as a JSON blob keyed by locale
 * (see resolveLocalizedText). User-owned categories (including per-goal
 * goal_contribution categories) always keep a plain string, since
 * user-entered text is never auto-translated.
 */
export function resolveCategoryName(rawName: string, categoryUserId: number | null, language: AppLanguage): string {
	if (categoryUserId !== null) {
		return rawName;
	}

	return resolveLocalizedText(rawName, language);
}
