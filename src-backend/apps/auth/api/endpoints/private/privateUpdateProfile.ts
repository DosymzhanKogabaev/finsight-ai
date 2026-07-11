import { UpdateProfileRequest, UserMeResponse } from '@/shared';
import { getUserByEmail, updateUserProfile } from '@/src-backend/apps/auth/api/services/user';
import { UserAlreadyExistsException } from '@/src-backend/apps/auth/exceptions/user';
import { handleError, UnauthorizedException } from '@/src-backend/apps/common';
import { OpenAPIRoute } from 'chanfana';
import { IRequest } from 'itty-router';
import { z } from 'zod';

const REQUEST_BODY_SCHEMA = z.object({
	full_name: z.string().min(1).optional(),
	email: z.string().email().optional(),
}) satisfies z.ZodType<UpdateProfileRequest>;

const RESPONSE_SCHEMA = z.object({
	id: z.number(),
	email: z.string(),
	full_name: z.string(),
	locale: z.string(),
	currency: z.string(),
	avatar_url: z.string().nullable(),
	subscription_plan: z.string(),
	subscription_status: z.string(),
	subscription_renew_at: z.number().nullable(),
	ai_usage_tokens: z.number(),
	created_at: z.date(),
	updated_at: z.date(),
}) satisfies z.ZodType<UserMeResponse>;

/**
 * PATCH /api/auth/private/me
 * Update the current authenticated user's full name and/or email.
 * Password changes are out of scope here — that flow depends on an email
 * verification code, which doesn't exist yet (see FIN-55).
 */
export class PrivateUpdateProfileAPI extends OpenAPIRoute {
	schema = {
		request: { body: { content: { 'application/json': { schema: REQUEST_BODY_SCHEMA } } } },
		responses: {
			'200': {
				description: 'Profile updated successfully',
				content: { 'application/json': { schema: RESPONSE_SCHEMA } },
			},
		},
		security: [{ BearerAuth: [] }],
	} as any;

	async handle(request: IRequest, env: Env, _ctx: ExecutionContext) {
		try {
			const userId = request.user?.user_id;
			if (!userId) {
				throw new UnauthorizedException('User not authenticated');
			}

			const data = await this.getValidatedData<typeof this.schema>();
			const { full_name, email } = data.body;

			if (email) {
				const existingUser = await getUserByEmail(env, email);
				if (existingUser && existingUser.id !== userId) {
					throw new UserAlreadyExistsException('An account with this email already exists');
				}
			}

			const updatedUser = await updateUserProfile(env, userId, { full_name, email });

			const response = {
				id: updatedUser.id,
				email: updatedUser.email,
				full_name: updatedUser.full_name,
				locale: updatedUser.locale,
				currency: updatedUser.currency,
				avatar_url: updatedUser.avatar_url,
				subscription_plan: updatedUser.subscription_plan,
				subscription_status: updatedUser.subscription_status,
				subscription_renew_at: updatedUser.subscription_renew_at,
				ai_usage_tokens: updatedUser.ai_usage_tokens,
				created_at: updatedUser.created_at,
				updated_at: updatedUser.updated_at,
			};
			return Response.json(response);
		} catch (error) {
			console.error('Update profile API error:', error);
			return handleError(error);
		}
	}
}
