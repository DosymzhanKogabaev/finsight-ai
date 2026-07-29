import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Box, Button, Card, CardContent, IconButton, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MenuRow } from '../components/common/MenuRow';
import { UserAvatar } from '../components/common/UserAvatar';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { logout, selectCurrentUser } from '../redux/slices/user/userSlice';
import { AuthRoutes, MainRoutes } from '../routes/routes';

export const Account = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const handleBack = useBackNavigate(MainRoutes.DASHBOARD);
	const dispatch = useAppDispatch();
	const currentUser = useAppSelector(selectCurrentUser);

	const handleLogout = () => {
		dispatch(logout());
		navigate(AuthRoutes.SIGN_IN);
	};

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('account.title')}</Typography>
			</Box>

			<Card elevation={2} sx={{ mb: 2 }}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
						<UserAvatar size={56} sx={{ flexShrink: 0 }} />
						<Box sx={{ minWidth: 0 }}>
							<Typography variant="body1" sx={{ fontWeight: 700 }} noWrap>
								{currentUser?.full_name}
							</Typography>
							<Typography variant="body2" color="text.secondary" noWrap>
								{currentUser?.email}
							</Typography>
						</Box>
					</Box>
					<Button fullWidth variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => navigate(MainRoutes.PROFILE)}>
						{t('account.editProfile')}
					</Button>
				</CardContent>
			</Card>

			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
				<MenuRow
					icon={<SettingsOutlinedIcon />}
					iconColor={theme.palette.primary.main}
					onClick={() => navigate(MainRoutes.SETTINGS)}
				>
					<Typography variant="body1" sx={{ fontWeight: 600 }}>
						{t('account.settings')}
					</Typography>
				</MenuRow>
				<MenuRow
					icon={<WorkspacePremiumOutlinedIcon />}
					iconColor={theme.palette.warning.main}
					onClick={() => navigate(MainRoutes.UPGRADE)}
				>
					<Typography variant="body1" sx={{ fontWeight: 600 }}>
						{t('account.subscription')}
					</Typography>
				</MenuRow>
				<MenuRow
					icon={<MenuBookOutlinedIcon />}
					iconColor={theme.palette.success.main}
					onClick={() => navigate(MainRoutes.KNOWLEDGE_BASE)}
				>
					<Typography variant="body1" sx={{ fontWeight: 600 }}>
						{t('account.knowledgeBase')}
					</Typography>
				</MenuRow>
				<MenuRow icon={<HelpOutlineOutlinedIcon />} iconColor={theme.palette.secondary.main} onClick={() => navigate(MainRoutes.HELP)}>
					<Typography variant="body1" sx={{ fontWeight: 600 }}>
						{t('account.help')}
					</Typography>
				</MenuRow>
			</Box>

			<MenuRow icon={<LogoutOutlinedIcon />} iconColor={theme.palette.error.main} onClick={handleLogout} hideChevron>
				<Typography variant="body1" sx={{ fontWeight: 600, color: 'error.main' }}>
					{t('auth.signOut')}
				</Typography>
			</MenuRow>
		</Box>
	);
};
