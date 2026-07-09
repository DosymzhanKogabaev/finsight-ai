import { AnalyzeInsightsRequest, InsightsResult } from '@/shared';
import { generateInsights } from '@/src-backend/apps/insights/api/services/insights';
import { handleError, parseRequestLanguage, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const REQUEST_BODY_SCHEMA = z
	.object({
		start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'start must be in YYYY-MM-DD format'),
		end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'end must be in YYYY-MM-DD format'),
	})
	.refine((data) => data.start <= data.end, { message: 'start date must not be after end date', path: ['start'] }) satisfies z.ZodType<AnalyzeInsightsRequest>;

const INSIGHT_SCHEMA = z.object({
	type: z.enum(['spending_change', 'saving_opportunity', 'goal_progress', 'warning', 'positive']),
	category: z.string().nullable(),
	message: z.string(),
});

const RESPONSE_SCHEMA = z.object({
	period: z.object({
		start: z.string(),
		end: z.string(),
		label: z.string(),
	}),
	currency: z.string(),
	summary: z.string(),
	insights: z.array(INSIGHT_SCHEMA),
	advice: z.string(),
	leftover_amount: z.number(),
}) satisfies z.ZodType<InsightsResult>;

/**
 * POST /api/insights/private/analyze
 * Generates AI-powered financial insights for a given date range, enforcing the
 * caller's per-tier monthly token quota (see the Business Plan Confluence page).
 */
export class PrivateAnalyzeInsightsAPI extends OpenAPIRoute {
	schema = {
		request: { body: { content: { 'application/json': { schema: REQUEST_BODY_SCHEMA } } } },
		responses: {
			'200': {
				description: 'Generated insights for the given month',
				content: { 'application/json': { schema: RESPONSE_SCHEMA } },
			},
			'402': {
				description: 'AI insights quota exceeded for this billing period',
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
			const { start, end } = data.body;

			const result = await generateInsights(env, request.user.user_id, start, end, parseRequestLanguage(request));

			return Response.json(result);
		} catch (error) {
			console.error('Analyze insights API error:', error);
			return handleError(error);
		}
	}
}
