import { userSchema } from '@/src-backend/db/schema';

export type User = typeof userSchema.$inferSelect;

// email_notifications_enabled/push_notifications_enabled are stored as raw
// 0/1 integers (matching the existing email_verified column convention) but
// exposed to the frontend as real booleans.
export type UserMeResponse = Omit<
	User,
	'password_hash' | 'deleted_at' | 'email_verified' | 'email_notifications_enabled' | 'push_notifications_enabled'
> & {
	email_notifications_enabled: boolean;
	push_notifications_enabled: boolean;
};

export type UploadAvatarResponse = {
	success: boolean;
	avatar_url: string;
};

// Email changes are deliberately excluded — that needs a verification code
// sent to the new address, which needs the email service (FIN-66) first.
export type UpdateProfileRequest = {
	full_name?: string;
	currency?: string;
	email_notifications_enabled?: boolean;
	push_notifications_enabled?: boolean;
};
