import { ArticleListItem } from '@/shared';
import { getPublishedArticles } from '@/src-backend/apps/articles/api/services/article';
import { handleError, parseRequestLanguage, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const ARTICLE_CATEGORY_SCHEMA = z.enum(['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other']);

const QUERY_SCHEMA = z.object({
	category: ARTICLE_CATEGORY_SCHEMA.optional(),
});

const RESPONSE_SCHEMA = z.array(
	z.object({
		id: z.number(),
		title: z.string(),
		slug: z.string(),
		category: ARTICLE_CATEGORY_SCHEMA,
		excerpt: z.string(),
		reading_time_minutes: z.number(),
		is_premium: z.boolean(),
		is_locked: z.boolean(),
		published_at: z.number(),
	})
) satisfies z.ZodType<ArticleListItem[]>;

/**
 * GET /api/articles/private
 * List published Knowledge Base articles (FIN-57). Premium articles are
 * gated per-request based on the caller's subscription_plan (see FIN-59) —
 * free users get title/excerpt only, Pro users get the full listing either way
 * (the list endpoint never returns body regardless of tier; use the
 * by-slug endpoint for the full article).
 */
export class PrivateGetArticlesAPI extends OpenAPIRoute {
	schema = {
		request: {
			query: QUERY_SCHEMA,
		},
		responses: {
			'200': {
				description: 'List of published articles',
				content: { 'application/json': { schema: RESPONSE_SCHEMA } },
			},
		},
		security: [{ BearerAuth: [] }],
	} as any;

	async handle(request: IRequest, env: Env, _ctx: ExecutionContext) {
		try {
			if (!request.user?.user_id) {
				throw new UnauthorizedException('User not authenticated');
			}

			const data = await this.getValidatedData<typeof this.schema>();
			const query = data.query as { category?: ArticleListItem['category'] };

			const articles = await getPublishedArticles(env, request.user.user_id, parseRequestLanguage(request), query.category);

			return Response.json(articles);
		} catch (error) {
			console.error('Get articles API error:', error);
			return handleError(error);
		}
	}
}
