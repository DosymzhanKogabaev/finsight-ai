import { PRO_BILLING_PERIOD_SECONDS, RegisterUserRequest, User } from '@/shared';
import { hashPassword } from '@/src-backend/apps/utils/password';
import { initDbConnect } from '@/src-backend/db';
import { userSchema } from '@/src-backend/db/schema';
import { and, eq, isNull } from 'drizzle-orm';

/**
 * Pro's AI-insights quota renews on a rolling monthly cycle; Free's is a one-time
 * lifetime allowance with no renewal (see FREE_QUOTA_TOKENS). Applied here — not just
 * from the analyze endpoint — so the reset isn't gated behind the user happening to
 * request an analysis; any fetch of the user (e.g. the /me endpoint on app load) keeps
 * it current.
 *
 * This reset is unconditional on time alone — there's no billing yet, so it can't check
 * whether a charge actually succeeded. Once a cron exists that bills the card on
 * subscription_renew_at, this needs to be reconciled with that: as written, a user could
 * open the app right after their renewal date, get a free lazy reset here, and keep the
 * fresh quota even if the subsequent charge attempt fails.
 */
async function refreshProQuotaIfRolledOver(env: Env, user: User): Promise<User> {
	if (user.subscription_plan !== 'pro') {
		return user;
	}

	const now = Math.floor(Date.now() / 1000);
	if (user.subscription_renew_at !== null && now < user.subscription_renew_at) {
		return user;
	}

	const db = initDbConnect(env);
	const subscription_renew_at = now + PRO_BILLING_PERIOD_SECONDS;
	await db.update(userSchema).set({ ai_usage_tokens: 0, subscription_renew_at }).where(eq(userSchema.id, user.id));

	return { ...user, ai_usage_tokens: 0, subscription_renew_at };
}

export async function getUserByEmail(env: Env, email: string): Promise<User> {
	const db = initDbConnect(env);
	const [user] = await db
		.select()
		.from(userSchema)
		.where(and(eq(userSchema.email, email), isNull(userSchema.deleted_at)))
		.limit(1);
	return user;
}

export async function getUserById(env: Env, userId: number): Promise<User> {
	const db = initDbConnect(env);
	const [user] = await db
		.select()
		.from(userSchema)
		.where(and(eq(userSchema.id, userId), isNull(userSchema.deleted_at)))
		.limit(1);
	if (!user) {
		return user;
	}
	return refreshProQuotaIfRolledOver(env, user);
}

export async function createUser(env: Env, user: RegisterUserRequest): Promise<User> {
	const db = initDbConnect(env);
	const passwordHash = await hashPassword(user.password);
	const [newUser] = await db
		.insert(userSchema)
		.values({
			email: user.email,
			password_hash: passwordHash,
			full_name: user.full_name,
		})
		.returning();
	return newUser;
}

export async function updateUserAvatar(env: Env, userId: number, avatarUrl: string): Promise<void> {
	const db = initDbConnect(env);
	await db.update(userSchema).set({ avatar_url: avatarUrl }).where(eq(userSchema.id, userId));
}

export async function deleteUserAvatar(env: Env, userId: number): Promise<void> {
	const db = initDbConnect(env);

	// Note: We need 2 queries here because SQLite/D1 doesn't support returning OLD values
	// Get the current avatar URL before updating (1st query)
	const [user] = await db.select({ avatar_url: userSchema.avatar_url }).from(userSchema).where(eq(userSchema.id, userId)).limit(1);

	// Update to remove avatar URL (2nd query)
	await db.update(userSchema).set({ avatar_url: null }).where(eq(userSchema.id, userId));

	// Delete the old avatar from R2 if it exists
	if (user?.avatar_url) {
		// console.log('Deleting avatar from R2:', user.avatar_url);
		await env.R2_BUCKET.delete(user.avatar_url);
	}
}
