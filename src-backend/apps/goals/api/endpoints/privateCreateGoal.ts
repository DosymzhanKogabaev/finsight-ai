import { CreateGoalRequest, GoalResponse } from '@/shared';
import { createGoal } from '@/src-backend/apps/goals/api/services/goal';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const REQUEST_BODY_SCHEMA = z.object({
	name: z.string().min(1).max(50),
	icon: z.string().nullable().optional(),
	color: z.string().nullable().optional(),
	target_amount: z.number().int().positive(),
	currency: z.string().optional(),
	target_date: z.number().int().positive().nullable().optional(),
	sort_order: z.number().int().min(0).optional(),
}) satisfies z.ZodType<CreateGoalRequest>;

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
 * POST /api/goals/private
 * Create a new financial goal for the authenticated user
 */
export class PrivateCreateGoalAPI extends OpenAPIRoute {
	schema = {
		request: { body: { content: { 'application/json': { schema: REQUEST_BODY_SCHEMA } } } },
		responses: {
			'201': {
				description: 'Goal successfully created',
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
			const goalData = data.body;

			const goal = await createGoal(env, request.user.user_id, goalData);

			return Response.json(goal, { status: 201 });
		} catch (error) {
			console.error('Create goal API error:', error);
			return handleError(error);
		}
	}
}
