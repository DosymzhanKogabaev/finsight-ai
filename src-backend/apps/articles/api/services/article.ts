import { Article, ArticleCategory, ArticleListItem, ArticleResponse } from '@/shared';
import { ArticleNotFoundException } from '@/src-backend/apps/articles/exceptions/article';
import { getUserById } from '@/src-backend/apps/auth/api/services/user';
import { AppLanguage, resolveLocalizedText } from '@/src-backend/apps/common';
import { initDbConnect } from '@/src-backend/db';

const EXCERPT_MAX_LENGTH = 200;

// Plain-text preview of the article body — used both for the list view and as
// the paywall preview shown in place of a locked premium article's body.
function buildExcerpt(body: string): string {
	const plainText = body
		.replace(/[#*_`>]/g, '')
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\s+/g, ' ')
		.trim();

	if (plainText.length <= EXCERPT_MAX_LENGTH) return plainText;

	const truncated = plainText.slice(0, EXCERPT_MAX_LENGTH);
	const lastSpace = truncated.lastIndexOf(' ');
	return `${truncated.slice(0, lastSpace > 0 ? lastSpace : EXCERPT_MAX_LENGTH)}…`;
}

async function resolveIsPro(env: Env, userId: number): Promise<boolean> {
	const user = await getUserById(env, userId);
	return user?.subscription_plan === 'pro';
}

// title/body are stored as a JSON blob keyed by locale (matching the
// categories.name convention — see resolveLocalizedText), so every read path
// needs to resolve them before anything downstream (e.g. the excerpt, which
// must be built from the resolved, correct-language body).
function resolveArticleText(
	row: Pick<Article, 'title' | 'body'>,
	language: AppLanguage
): { title: string; body: string } {
	return {
		title: resolveLocalizedText(row.title, language),
		body: resolveLocalizedText(row.body, language),
	};
}

function toListItem(
	row: Pick<Article, 'id' | 'title' | 'slug' | 'category' | 'body' | 'reading_time_minutes' | 'is_premium' | 'published_at'>,
	isPro: boolean,
	language: AppLanguage
): ArticleListItem {
	const isPremium = row.is_premium === 1;
	const { title, body } = resolveArticleText(row, language);

	return {
		id: row.id,
		title,
		slug: row.slug,
		category: row.category as ArticleCategory,
		excerpt: buildExcerpt(body),
		reading_time_minutes: row.reading_time_minutes,
		is_premium: isPremium,
		is_locked: isPremium && !isPro,
		published_at: row.published_at as number,
	};
}

export async function getPublishedArticles(
	env: Env,
	userId: number,
	language: AppLanguage,
	category?: ArticleCategory
): Promise<ArticleListItem[]> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	let query = `
		SELECT id, title, slug, category, body, reading_time_minutes, is_premium, published_at
		FROM articles
		WHERE published_at IS NOT NULL
		AND deleted_at IS NULL
	`;

	const values: any[] = [];

	if (category) {
		query += ' AND category = ?';
		values.push(category);
	}

	query += ' ORDER BY published_at DESC';

	const [isPro, results] = await Promise.all([
		resolveIsPro(env, userId),
		d1Client
			.prepare(query)
			.bind(...values)
			.all<Article>(),
	]);

	return (results.results || []).map((row) => toListItem(row, isPro, language));
}

export async function getPublishedArticleBySlug(env: Env, userId: number, slug: string, language: AppLanguage): Promise<ArticleResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const [isPro, row] = await Promise.all([
		resolveIsPro(env, userId),
		d1Client
			.prepare(
				`
				SELECT id, title, slug, category, body, reading_time_minutes, is_premium, published_at
				FROM articles
				WHERE slug = ?
				AND published_at IS NOT NULL
				AND deleted_at IS NULL
			`
			)
			.bind(slug)
			.first<Article>(),
	]);

	if (!row) {
		throw new ArticleNotFoundException();
	}

	const listItem = toListItem(row, isPro, language);
	const { body } = resolveArticleText(row, language);

	return {
		...listItem,
		body: listItem.is_locked ? null : body,
	};
}
