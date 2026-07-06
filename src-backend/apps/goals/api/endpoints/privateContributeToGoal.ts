import { ContributeToGoalRequest, GoalResponse } from '@/shared';
import { contributeToGoal } from '@/src-backend/apps/goals/api/services/goal';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const REQUEST_BODY_SCHEMA = z.object({
	amount: z.number().int().positive(),
	title: z.string().min(1).max(60).optional(),
	description: z.string().optional(),
	occurred_at: z.number().int().positive().optional(),
}) satisfies z.ZodType<ContributeToGoalRequest>;

const PARAMS_SCHEMA = z.object({
	id: z.coerce.number().int().positive(),
}) satisfies z.ZodType<{ id: number }>;

const CATEGORY_INFO_SCHEMA = z.object({
	id: z.number(),
	type: z.literal('goal_contribution'),
	name: z.string(),
	icon: z.string().nullable(),
	color: z.string().nullable(),
});

const RESPONSE_SCHEMA = z.object({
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
}) satisfies z.ZodType<GoalResponse>;

/**
 * POST /api/goals/private/:id/contribute
 * Record a contribution toward a goal. Internally this creates a transaction tagged
 * with the goal's dedicated category, so it's automatically included in current_amount
 * and excluded from income/expense dashboard totals.
 */
export class PrivateContributeToGoalAPI extends OpenAPIRoute {
	schema = {
		request: { body: { content: { 'application/json': { schema: REQUEST_BODY_SCHEMA } } }, params: PARAMS_SCHEMA },
		responses: {
			'201': {
				description: 'Contribution recorded, updated goal returned',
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
			const contribution = data.body;
			const goalId = data.params.id;

			const goal = await contributeToGoal(env, request.user.user_id, goalId, contribution);

			return Response.json(goal, { status: 201 });
		} catch (error) {
			console.error('Contribute to goal API error:', error);
			return handleError(error);
		}
	}
}
