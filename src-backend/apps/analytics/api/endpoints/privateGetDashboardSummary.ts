import { DashboardSummaryResponse, TransactionResponse } from '@/shared';
import { handleError, parseRequestLanguage, UnauthorizedException } from '@/src-backend/apps/common';
import { getDashboardSummary } from '@/src-backend/apps/analytics/api/services/analytics';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const QUERY_SCHEMA = z.object({
	month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
});

const CATEGORY_INFO_SCHEMA = z.object({
	id: z.number(),
	type: z.enum(['income', 'expense']),
	name: z.string(),
	icon: z.string().nullable(),
	color: z.string().nullable(),
});

const TRANSACTION_RESPONSE_SCHEMA = z.object({
	id: z.number(),
	user_id: z.number(),
	category_id: z.number(),
	category: CATEGORY_INFO_SCHEMA,
	amount: z.number(),
	currency: z.string(),
	title: z.string(),
	description: z.string().nullable(),
	occurred_at: z.number(),
	created_at: z.number(),
	updated_at: z.number(),
}) satisfies z.ZodType<TransactionResponse>;

const RESPONSE_SCHEMA = z.object({
	current_month: z.object({
		income: z.number(),
		expenses: z.number(),
		net: z.number(),
		transactions_count: z.number(),
	}),
	previous_month: z.object({
		income: z.number(),
		expenses: z.number(),
		net: z.number(),
		transactions_count: z.number(),
	}),
	changes: z.object({
		income_percent: z.number(),
		expenses_percent: z.number(),
		net_percent: z.number(),
	}),
	expense_breakdown: z.array(
		z.object({
			category_id: z.number(),
			category_name: z.string(),
			category_icon: z.string().nullable(),
			category_color: z.string().nullable(),
			amount: z.number(),
			percentage: z.number(),
		}),
	),
	recent_transactions: z.array(TRANSACTION_RESPONSE_SCHEMA),
}) satisfies z.ZodType<DashboardSummaryResponse>;

/**
 * GET /api/analytics/dashboard-summary
 * Get dashboard summary with current/previous month data, changes, and breakdown
 */
export class PrivateGetDashboardSummaryAPI extends OpenAPIRoute {
	schema = {
		request: {
			query: QUERY_SCHEMA,
		},
		responses: {
			'200': {
				description: 'Dashboard summary retrieved successfully',
				content: {
					'application/json': {
						schema: RESPONSE_SCHEMA,
					},
				},
			},
			'401': {
				description: 'Unauthorized',
			},
			'400': {
				description: 'Invalid month format',
			},
		},
		tags: ['Analytics - Private'],
		security: [
			{
				BearerAuth: [],
			},
		],
	} as any;

	async handle(request: IRequest, env: Env, _context: ExecutionContext) {
		try {
			const userId = request.user?.user_id;
			if (!userId) {
				throw new UnauthorizedException('User not authenticated');
			}

			const data = await this.getValidatedData<typeof this.schema>();
			const { month } = data.query;

			const summary = await getDashboardSummary(env, userId, month, parseRequestLanguage(request));

			return Response.json(summary);
		} catch (error) {
			console.error('Get dashboard summary API error:', error);
			return handleError(error);
		}
	}
}
