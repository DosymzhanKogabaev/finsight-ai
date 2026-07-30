import { ArticleResponse } from '@/shared';
import { getPublishedArticleBySlug } from '@/src-backend/apps/articles/api/services/article';
import { handleError, parseRequestLanguage, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const PARAMS_SCHEMA = z.object({
	slug: z.string().min(1),
}) satisfies z.ZodType<{ slug: string }>;

const RESPONSE_SCHEMA = z.object({
	id: z.number(),
	title: z.string(),
	slug: z.string(),
	category: z.enum(['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other']),
	excerpt: z.string(),
	reading_time_minutes: z.number(),
	is_premium: z.boolean(),
	is_locked: z.boolean(),
	published_at: z.number(),
	body: z.string().nullable(),
}) satisfies z.ZodType<ArticleResponse>;

/**
 * GET /api/articles/private/:slug
 * Get a single published article by slug. `body` is null when the article
 * is premium and the caller isn't on the Pro plan (see FIN-59) — the
 * frontend falls back to `excerpt` as the paywall preview.
 */
export class PrivateGetArticleAPI extends OpenAPIRoute {
	schema = {
		request: {
			params: PARAMS_SCHEMA,
		},
		responses: {
			'200': {
				description: 'Article found',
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

			const article = await getPublishedArticleBySlug(env, request.user.user_id, data.params.slug, parseRequestLanguage(request));

			return Response.json(article);
		} catch (error) {
			console.error('Get article API error:', error);
			return handleError(error);
		}
	}
}
