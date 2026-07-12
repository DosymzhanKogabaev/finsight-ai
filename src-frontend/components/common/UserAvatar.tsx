import { Avatar, Typography, useTheme } from '@mui/material';
import { alpha, SxProps, Theme } from '@mui/material/styles';
import { useAppSelector } from '../../redux/hooks';
import { selectCurrentUser } from '../../redux/slices/user/userSlice';
import { getAvatarUrl, getInitials } from '../../utils';

interface UserAvatarProps {
	size?: number;
	onClick?: () => void;
	sx?: SxProps<Theme>;
}

/**
 * The current user's avatar: their uploaded photo if set, else a tinted
 * (Aperture) or solid (Classic) circle with their initials.
 */
export const UserAvatar = ({ size = 40, onClick, sx }: UserAvatarProps) => {
	const theme = useTheme();
	const currentUser = useAppSelector(selectCurrentUser);

	return (
		<Avatar
			src={getAvatarUrl(currentUser?.avatar_url)}
			onClick={onClick}
			sx={{
				width: size,
				height: size,
				bgcolor: theme.custom?.tintedAvatars ? alpha(theme.palette.primary.main, 0.15) : 'primary.main',
				color: theme.custom?.tintedAvatars ? 'primary.main' : '#fff',
				cursor: onClick ? 'pointer' : 'default',
				...sx,
			}}
		>
			<Typography sx={{ fontWeight: 700, fontSize: size * 0.36 }}>{getInitials(currentUser?.full_name)}</Typography>
		</Avatar>
	);
};
