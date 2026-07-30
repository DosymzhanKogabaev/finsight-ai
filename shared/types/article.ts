import { articlesSchema } from '@/src-backend/db/schema/articles';

export type Article = typeof articlesSchema.$inferSelect;

export type ArticleCategory = 'budgeting' | 'saving' | 'investing' | 'debt' | 'credit' | 'taxes' | 'other';

export const ARTICLE_CATEGORIES: ArticleCategory[] = ['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other'];

// is_premium is stored as a raw 0/1 integer (matching the users.email_verified
// convention) but exposed to the frontend as a real boolean, like
// email_notifications_enabled on UserMeResponse.
export type ArticleListItem = {
	id: number;
	title: string;
	slug: string;
	category: ArticleCategory;
	excerpt: string;
	reading_time_minutes: number;
	is_premium: boolean;
	// True when this is a premium article and the requester isn't on the Pro
	// plan — the frontend uses this to render the paywall preview (FIN-61).
	is_locked: boolean;
	published_at: number;
};

// body is null when is_locked is true — free users never receive premium
// article bodies over the wire, not just a UI-hidden field.
export type ArticleResponse = ArticleListItem & {
	body: string | null;
};
