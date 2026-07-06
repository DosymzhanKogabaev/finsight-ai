import { GoalResponse } from '@/shared';
import { getGoals } from '@/src-backend/apps/goals/api/services/goal';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const QUERY_SCHEMA = z.object({
	status: z.enum(['active', 'completed', 'archived']).optional(),
});

const CATEGORY_INFO_SCHEMA = z.object({
	id: z.number(),
	type: z.literal('goal_contribution'),
	name: z.string(),
	icon: z.string().nullable(),
	color: z.string().nullable(),
});

const RESPONSE_SCHEMA = z.array(
	z.object({
		id: z.number(),
		user_id: z.number(),
		category_id: z.number(),
		category: CATEGORY_INFO_SCHEMA,
		target_amount: z.number(),
		currency: z.string(),
		target_date: z.number().nullable(),
		status: z.enum(['active', 'completed', 'archived']),
		sort_order: z.number(),
		current_amount: z.number(),
		created_at: z.number(),
		updated_at: z.number(),
	}),
) satisfies z.ZodType<GoalResponse[]>;

/**
 * GET /api/goals/private
 * Get all goals for the authenticated user
 */
export class PrivateGetGoalsAPI extends OpenAPIRoute {
	schema = {
		request: {
			query: QUERY_SCHEMA,
		},
		responses: {
			'200': {
				description: 'List of goals',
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
			const query = data.query as { status?: 'active' | 'completed' | 'archived' };

			const goals = await getGoals(env, request.user.user_id, query.status);

			return Response.json(goals);
		} catch (error) {
			console.error('Get goals API error:', error);
			return handleError(error);
		}
	}
}
