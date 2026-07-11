import { userSchema } from '@/src-backend/db/schema';

export type User = typeof userSchema.$inferSelect;

export type UserMeResponse = Omit<User, 'password_hash' | 'deleted_at' | 'email_verified'>;

export type UploadAvatarResponse = {
	success: boolean;
	avatar_url: string;
};

// Email changes are deliberately excluded — that needs a verification code
// sent to the new address, which needs the email service (FIN-66) first.
export type UpdateProfileRequest = {
	full_name?: string;
};
