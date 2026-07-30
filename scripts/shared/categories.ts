// Duplicated from shared/types/article.ts rather than imported — that file
// pulls in the `@/src-backend/*`-aliased articlesSchema import for its
// Article type, and these standalone scripts run outside Vite/Wrangler's
// module resolution, so the alias wouldn't resolve. Keep this list in sync
// with ArticleCategory in shared/types/article.ts if it ever changes.
export type ArticleCategory = 'budgeting' | 'saving' | 'investing' | 'debt' | 'credit' | 'taxes' | 'other';

export const ARTICLE_CATEGORIES: ArticleCategory[] = ['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other'];
