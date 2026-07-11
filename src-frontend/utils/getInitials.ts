export const getInitials = (fullName: string | undefined): string => {
	if (!fullName) return '?';
	const parts = fullName.trim().split(/\s+/);
	const initials = parts
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join('');
	return initials || '?';
};
