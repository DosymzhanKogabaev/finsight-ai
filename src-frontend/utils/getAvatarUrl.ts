// `avatar_url` on the user model is just the raw R2 object key (e.g.
// "42/avatar.png"), not a full URL — the backend serves R2 objects through
// the /cdn/{key} route (src-backend/middlewares/cdn.ts), so build that URL here.
export const getAvatarUrl = (avatarKey: string | null | undefined): string | undefined => {
	if (!avatarKey) return undefined;
	const apiPrefix: string = import.meta.env.VITE_API_URL;
	return `${apiPrefix}/cdn/${avatarKey}`;
};
