import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import { Alert, Box, Button, CircularProgress, IconButton, Typography, useTheme } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MenuRow } from '../components/common/MenuRow';
import { UserAvatar } from '../components/common/UserAvatar';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { getMe } from '../redux/slices/user/asyncReducers';
import { logout, selectCurrentUser } from '../redux/slices/user/userSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { AuthRoutes, MainRoutes } from '../routes/routes';
import { getErrorMessage, isAuthError } from '../utils';

export const Profile = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const handleBack = useBackNavigate(MainRoutes.ACCOUNT);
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
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('profile.title')}</Typography>
			</Box>

			<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
				<Box sx={{ position: 'relative' }}>
					<UserAvatar size={96} />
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
				<MenuRow icon={<PersonOutlineOutlinedIcon />} iconColor={theme.palette.primary.main} onClick={() => setEditOpen(true)}>
					<Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
						{t('auth.fullName')}
					</Typography>
					<Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
						{currentUser.full_name}
					</Typography>
				</MenuRow>
				<MenuRow icon={<EmailOutlinedIcon />} iconColor={theme.palette.success.main}>
					<Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
						{t('auth.email')}
					</Typography>
					<Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
						{currentUser.email}
					</Typography>
				</MenuRow>
			</Box>

			<Button fullWidth variant="outlined" color="error" size="large" startIcon={<LogoutIcon />} onClick={handleLogout}>
				{t('auth.signOut')}
			</Button>

			<EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />
		</Box>
	);
};
