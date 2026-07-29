import CheckIcon from '@mui/icons-material/Check';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { Box, Button, Card, CardContent, Chip, IconButton, Tooltip, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { useAppSelector } from '../redux/hooks';
import { selectCurrentUser } from '../redux/slices/user/userSlice';
import { MainRoutes } from '../routes/routes/main';
import { formatShortDate } from '../utils';

const PerkItem = ({ children }: { children: ReactNode }) => {
	const theme = useTheme();
	return (
		<Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
			<Box
				sx={{
					width: 6,
					height: 6,
					borderRadius: '50%',
					bgcolor: theme.palette.primary.main,
					mt: '9px',
					flexShrink: 0,
				}}
			/>
			<Typography variant="body2">{children}</Typography>
		</Box>
	);
};

export const Subscription = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const handleBack = useBackNavigate(MainRoutes.ACCOUNT);
	const currentUser = useAppSelector(selectCurrentUser);
	const isPro = currentUser?.subscription_plan === 'pro';

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('subscription.title')}</Typography>
			</Box>

			{isPro ? (
				<>
					<Card
						elevation={2}
						sx={{ mb: 2, border: `2px solid ${theme.palette.primary.main}`, bgcolor: alpha(theme.palette.primary.main, 0.04) }}
					>
						<CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 3 }}>
							<Box
								sx={{
									width: 56,
									height: 56,
									borderRadius: '50%',
									bgcolor: 'primary.main',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									mb: 1.5,
								}}
							>
								<CheckIcon sx={{ color: '#fff', fontSize: 32 }} />
							</Box>
							<Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
								{t('subscription.youreOnPro')}
							</Typography>
							<Typography variant="body2" color="text.secondary">
								{t('subscription.proTokens')} · {t('subscription.proModel')}
								{currentUser?.subscription_renew_at != null &&
									` · ${t('subscription.renews', { date: formatShortDate(currentUser.subscription_renew_at) })}`}
							</Typography>
						</CardContent>
					</Card>

					<Card elevation={2} sx={{ mb: 2 }}>
						<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
							<Typography variant="body1" sx={{ fontWeight: 700 }}>
								{t('subscription.yourPerks')}
							</Typography>
							<PerkItem>{t('subscription.proArticles')}</PerkItem>
							<PerkItem>{t('subscription.proDigests')}</PerkItem>
						</CardContent>
					</Card>

					<Tooltip title={t('common.comingSoon')}>
						<Button fullWidth variant="outlined" size="large">
							{t('subscription.manageBilling')}
						</Button>
					</Tooltip>
				</>
			) : (
				<>
					<Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
						{t('subscription.upgradeTitle')}
					</Typography>
					<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
						{t('subscription.upgradeSubtitle')}
					</Typography>

					<Card elevation={2} sx={{ mb: 2 }}>
						<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
							<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
								<Typography variant="h6" sx={{ fontWeight: 700 }}>
									{t('subscription.free')}
								</Typography>
								<Chip label={t('subscription.currentPlan')} size="small" />
							</Box>
							<Typography variant="h4" sx={{ fontWeight: 700 }}>
								$0
							</Typography>
							<PerkItem>{t('subscription.freeTokens')}</PerkItem>
							<PerkItem>{t('subscription.freeModel')}</PerkItem>
						</CardContent>
					</Card>

					<Card
						elevation={2}
						sx={{ mb: 2, border: `2px solid ${theme.palette.primary.main}`, bgcolor: alpha(theme.palette.primary.main, 0.04) }}
					>
						<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
							<Typography variant="h6" sx={{ fontWeight: 700 }}>
								{t('subscription.pro')}
							</Typography>
							<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
								<Typography variant="h4" sx={{ fontWeight: 700 }}>
									$4.99
								</Typography>
								<Typography variant="body2" color="text.secondary">
									{t('subscription.perMonth')}
								</Typography>
							</Box>
							<PerkItem>{t('subscription.proTokens')}</PerkItem>
							<PerkItem>{t('subscription.proArticles')}</PerkItem>
							<PerkItem>{t('subscription.proDigests')}</PerkItem>
							<PerkItem>{t('subscription.proModel')}</PerkItem>
						</CardContent>
					</Card>

					<Tooltip title={t('common.comingSoon')}>
						<Button fullWidth variant="contained" size="large">
							{t('subscription.upgradeButton')}
						</Button>
					</Tooltip>
				</>
			)}
		</Box>
	);
};
