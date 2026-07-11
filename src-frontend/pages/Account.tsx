import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Avatar, Box, Button, Card, CardContent, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getAvatarUrl, getInitials } from '../utils';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { logout, selectCurrentUser } from '../redux/slices/user/userSlice';
import { AuthRoutes, MainRoutes } from '../routes/routes';

interface AccountMenuRowProps {
	icon: ReactNode;
	iconColor: string;
	label: string;
	onClick: () => void;
	comingSoon?: boolean;
	destructive?: boolean;
}

const AccountMenuRow = ({ icon, iconColor, label, onClick, comingSoon, destructive }: AccountMenuRowProps) => {
	const { t } = useTranslation();
	const theme = useTheme();

	const row = (
		<Card elevation={2}>
			<CardContent
				onClick={onClick}
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 1.5,
					cursor: 'pointer',
					'&:hover': { bgcolor: 'action.hover' },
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
				<Typography variant="body1" sx={{ fontWeight: 600, flex: 1, color: destructive ? 'error.main' : 'text.primary' }}>
					{label}
				</Typography>
				{!destructive && <ChevronRightIcon sx={{ color: 'text.secondary' }} />}
			</CardContent>
		</Card>
	);

	return comingSoon ? <Tooltip title={t('common.comingSoon')}>{row}</Tooltip> : row;
};

export const Account = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();
	const currentUser = useAppSelector(selectCurrentUser);

	const handleLogout = () => {
		dispatch(logout());
		navigate(AuthRoutes.SIGN_IN);
	};

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={() => navigate(-1)} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('account.title')}</Typography>
			</Box>

			<Card elevation={2} sx={{ mb: 2 }}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
						<Avatar
							src={getAvatarUrl(currentUser?.avatar_url)}
							sx={{
								width: 56,
								height: 56,
								bgcolor: theme.custom?.tintedAvatars ? alpha(theme.palette.primary.main, 0.15) : 'primary.main',
								color: theme.custom?.tintedAvatars ? 'primary.main' : '#fff',
								flexShrink: 0,
							}}
						>
							<Typography variant="h6" sx={{ fontWeight: 700 }}>
								{getInitials(currentUser?.full_name)}
							</Typography>
						</Avatar>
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
				<AccountMenuRow
					icon={<SettingsOutlinedIcon />}
					iconColor={theme.palette.primary.main}
					label={t('account.settings')}
					onClick={() => {}}
					comingSoon
				/>
				<AccountMenuRow
					icon={<WorkspacePremiumOutlinedIcon />}
					iconColor={theme.palette.warning.main}
					label={t('account.subscription')}
					onClick={() => {}}
					comingSoon
				/>
				<AccountMenuRow
					icon={<HelpOutlineOutlinedIcon />}
					iconColor={theme.palette.secondary.main}
					label={t('account.help')}
					onClick={() => {}}
					comingSoon
				/>
			</Box>

			<AccountMenuRow
				icon={<LogoutOutlinedIcon />}
				iconColor={theme.palette.error.main}
				label={t('auth.signOut')}
				onClick={handleLogout}
				destructive
			/>
		</Box>
	);
};
