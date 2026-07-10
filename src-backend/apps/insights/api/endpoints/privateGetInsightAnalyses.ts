import { InsightAnalysisResponse } from '@/shared';
import { getInsightAnalyses } from '@/src-backend/apps/insights/api/services/history';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const QUERY_SCHEMA = z.object({
	limit: z.coerce.number().int().positive().max(100).optional(),
});

const INSIGHT_SCHEMA = z.object({
	type: z.enum(['spending_change', 'saving_opportunity', 'goal_progress', 'warning', 'positive']),
	category: z.string().nullable(),
	message: z.string(),
});

const RESPONSE_SCHEMA = z.array(
	z.object({
		id: z.number(),
		created_at: z.number(),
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
	}),
) satisfies z.ZodType<InsightAnalysisResponse[]>;

/**
 * GET /api/insights/private
 * Lists the authenticated user's past AI insight analyses, most recent first.
 * Free to read - no quota is spent viewing history, only generating a new analysis.
 */
export class PrivateGetInsightAnalysesAPI extends OpenAPIRoute {
	schema = {
		request: {
			query: QUERY_SCHEMA,
		},
		responses: {
			'200': {
				description: 'List of past insight analyses',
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
			const { limit } = data.query;

			const analyses = await getInsightAnalyses(env, request.user.user_id, limit);

			return Response.json(analyses);
		} catch (error) {
			console.error('Get insight analyses API error:', error);
			return handleError(error);
		}
	}
}
