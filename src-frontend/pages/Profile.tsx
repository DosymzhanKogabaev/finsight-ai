import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import { Alert, Avatar, Box, Button, Card, CardContent, CircularProgress, IconButton, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { getMe } from '../redux/slices/user/asyncReducers';
import { logout, selectCurrentUser } from '../redux/slices/user/userSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { AuthRoutes } from '../routes/routes';
import { getAvatarUrl, getErrorMessage, getInitials, isAuthError } from '../utils';

interface ProfileInfoRowProps {
	icon: ReactNode;
	iconColor: string;
	label: string;
	value: string;
	onClick?: () => void;
}

const ProfileInfoRow = ({ icon, iconColor, label, value, onClick }: ProfileInfoRowProps) => {
	const theme = useTheme();

	return (
		<Card elevation={2}>
			<CardContent
				onClick={onClick}
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 1.5,
					cursor: onClick ? 'pointer' : 'default',
					'&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
					'&:last-child': { pb: 2 },
				}}
			>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						width: 40,
						height: 40,
						borderRadius: '12px',
						bgcolor: theme.custom?.tintedAvatars ? alpha(iconColor, 0.15) : iconColor,
						color: theme.custom?.tintedAvatars ? iconColor : '#fff',
						flexShrink: 0,
					}}
				>
					{icon}
				</Box>
				<Box sx={{ minWidth: 0, flex: 1 }}>
					<Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
						{label}
					</Typography>
					<Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
						{value}
					</Typography>
				</Box>
				{onClick && <ChevronRightIcon sx={{ color: 'text.secondary' }} />}
			</CardContent>
		</Card>
	);
};

export const Profile = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const currentUser = useAppSelector(selectCurrentUser);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [editOpen, setEditOpen] = useState(false);

	useEffect(() => {
		const fetchUserData = async () => {
			try {
				setLoading(true);
				setError(null);
				await dispatch(getMe()).unwrap();
			} catch (err: any) {
				console.error('Failed to fetch user data:', err);
				setError(getErrorMessage(err));
				// If unauthorized, logout and redirect
				if (isAuthError(err)) {
					dispatch(logout());
					navigate(AuthRoutes.SIGN_IN);
				}
			} finally {
				setLoading(false);
			}
		};

		// Always fetch user data to ensure token is valid and data is up-to-date
		// This also triggers automatic token refresh if needed
		fetchUserData();
	}, [dispatch, navigate]);

	const handleLogout = () => {
		dispatch(logout());
		navigate(AuthRoutes.SIGN_IN);
	};

	if (loading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
				<CircularProgress />
			</Box>
		);
	}

	if (error || !currentUser) {
		return (
			<Alert severity="error" sx={{ maxWidth: 600 }}>
				{error || t('error.generic')}
			</Alert>
		);
	}

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={() => navigate(-1)} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('profile.title')}</Typography>
			</Box>

			<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
				<Box sx={{ position: 'relative' }}>
					<Avatar
						src={getAvatarUrl(currentUser.avatar_url)}
						sx={{
							width: 96,
							height: 96,
							bgcolor: theme.custom?.tintedAvatars ? alpha(theme.palette.primary.main, 0.15) : 'primary.main',
							color: theme.custom?.tintedAvatars ? 'primary.main' : '#fff',
						}}
					>
						<Typography variant="h4" sx={{ fontWeight: 700 }}>
							{getInitials(currentUser.full_name)}
						</Typography>
					</Avatar>
					<IconButton
						onClick={() => setEditOpen(true)}
						sx={{
							position: 'absolute',
							bottom: -2,
							right: -2,
							bgcolor: 'primary.main',
							color: '#fff',
							width: 32,
							height: 32,
							'&:hover': { bgcolor: 'primary.dark' },
						}}
					>
						<EditOutlinedIcon sx={{ fontSize: 18 }} />
					</IconButton>
				</Box>
			</Box>

			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
				<ProfileInfoRow
					icon={<PersonOutlineOutlinedIcon />}
					iconColor={theme.palette.primary.main}
					label={t('auth.fullName')}
					value={currentUser.full_name}
					onClick={() => setEditOpen(true)}
				/>
				<ProfileInfoRow
					icon={<EmailOutlinedIcon />}
					iconColor={theme.palette.success.main}
					label={t('auth.email')}
					value={currentUser.email}
				/>
			</Box>

			<Button fullWidth variant="outlined" color="error" size="large" startIcon={<LogoutIcon />} onClick={handleLogout}>
				{t('auth.signOut')}
			</Button>

			<EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />
		</Box>
	);
};
