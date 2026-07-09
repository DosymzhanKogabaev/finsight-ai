import { InsightsInputPayload } from '@/shared';
import { buildInsightsInput } from '@/src-backend/apps/insights/api/services/aggregation';
import { handleError, parseRequestLanguage, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const QUERY_SCHEMA = z
	.object({
		start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'start must be in YYYY-MM-DD format'),
		end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'end must be in YYYY-MM-DD format'),
	})
	.refine((data) => data.start <= data.end, { message: 'start date must not be after end date', path: ['start'] });

const MONTHLY_TREND_ENTRY_SCHEMA = z.object({
	month: z.string(),
	income_total: z.number(),
	expense_total: z.number(),
});

const CATEGORY_TREND_ENTRY_SCHEMA = z.object({
	name: z.string(),
	type: z.enum(['income', 'expense']),
	monthly_amounts: z.array(z.number()),
});

const TRANSACTION_SCHEMA = z.object({
	date: z.string(),
	category: z.string(),
	amount: z.number(),
	description: z.string().nullable(),
});

const GOAL_SCHEMA = z.object({
	name: z.string(),
	target_amount: z.number(),
	current_amount: z.number(),
	target_date: z.string().nullable(),
});

const RESPONSE_SCHEMA = z.object({
	language: z.enum(['en', 'ru', 'kk']),
	currency: z.string(),
	period: z.object({
		start: z.string(),
		end: z.string(),
		label: z.string(),
	}),
	current_period_summary: z.object({
		income_total: z.number(),
		expense_total: z.number(),
	}),
	monthly_trend: z.array(MONTHLY_TREND_ENTRY_SCHEMA),
	category_trend: z.array(CATEGORY_TREND_ENTRY_SCHEMA),
	current_period_transactions: z.array(TRANSACTION_SCHEMA),
	goals: z.array(GOAL_SCHEMA),
}) satisfies z.ZodType<InsightsInputPayload>;

/**
 * GET /api/insights/private/preview
 * Returns the raw aggregated payload that would be sent to the LLM for a given date range,
 * without calling the LLM. Lets the aggregation pipeline (FIN-38) be verified independently
 * of the analysis endpoint (FIN-39), which will reuse the same buildInsightsInput() call.
 */
export class PrivatePreviewInsightsInputAPI extends OpenAPIRoute {
	schema = {
		request: {
			query: QUERY_SCHEMA,
		},
		responses: {
			'200': {
				description: 'Aggregated insights input payload for the given month',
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
			const { start, end } = data.query;

			const payload = await buildInsightsInput(env, request.user.user_id, start, end, parseRequestLanguage(request));

			return Response.json(payload);
		} catch (error) {
			console.error('Preview insights input API error:', error);
			return handleError(error);
		}
	}
}
