import { deleteGoal } from '@/src-backend/apps/goals/api/services/goal';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const PARAMS_SCHEMA = z.object({
	id: z.coerce.number().int().positive(),
}) satisfies z.ZodType<{ id: number }>;

/**
 * DELETE /api/goals/private/:id
 * Delete (soft delete) a goal and its dedicated category for the authenticated user
 */
export class PrivateDeleteGoalAPI extends OpenAPIRoute {
	schema = {
		request: {
			params: PARAMS_SCHEMA,
		},
		responses: {
			'204': {
				description: 'Goal successfully deleted',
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
			const goalId = data.params.id;

			await deleteGoal(env, request.user.user_id, goalId);

			return new Response(null, { status: 204 });
		} catch (error) {
			console.error('Delete goal API error:', error);
			return handleError(error);
		}
	}
}
