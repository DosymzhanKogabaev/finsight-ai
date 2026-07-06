import { GoalResponse, UpdateGoalRequest } from '@/shared';
import { updateGoal } from '@/src-backend/apps/goals/api/services/goal';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const REQUEST_BODY_SCHEMA = z.object({
	name: z.string().min(1).max(50).optional(),
	icon: z.string().nullable().optional(),
	color: z.string().nullable().optional(),
	target_amount: z.number().int().positive().optional(),
	currency: z.string().optional(),
	target_date: z.number().int().positive().nullable().optional(),
	status: z.enum(['active', 'completed', 'archived']).optional(),
	sort_order: z.number().int().min(0).optional(),
}) satisfies z.ZodType<UpdateGoalRequest>;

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
 * PUT /api/goals/private/:id
 * Update a goal (and its dedicated category's name/icon/color) for the authenticated user
 */
export class PrivateUpdateGoalAPI extends OpenAPIRoute {
	schema = {
		request: { body: { content: { 'application/json': { schema: REQUEST_BODY_SCHEMA } } }, params: PARAMS_SCHEMA },
		responses: {
			'200': {
				description: 'Goal successfully updated',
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
			const updateData = data.body;
			const goalId = data.params.id;

			const goal = await updateGoal(env, request.user.user_id, goalId, updateData);

			return Response.json(goal);
		} catch (error) {
			console.error('Update goal API error:', error);
			return handleError(error);
		}
	}
}
