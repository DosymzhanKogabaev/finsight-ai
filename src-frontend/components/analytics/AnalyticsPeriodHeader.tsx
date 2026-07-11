import { Box, Button, Card, CardContent, LinearProgress, Tooltip, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { resolveQuotaTokens } from '@/shared';
import { useAppSelector } from '../../redux/hooks';
import { selectCurrentUser } from '../../redux/slices/user/userSlice';
import { DateRange, DateRangePicker } from '../common/DateRangePicker';

interface AnalyticsPeriodHeaderProps {
	dateRange: DateRange;
	onDateRangeChange: (range: DateRange) => void;
	onAnalyze: () => void;
	analyzing: boolean;
}

const formatResetDate = (unixSeconds: number) => {
	return new Date(unixSeconds * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const AnalyticsPeriodHeader = ({ dateRange, onDateRangeChange, onAnalyze, analyzing }: AnalyticsPeriodHeaderProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const currentUser = useAppSelector(selectCurrentUser);

	// Free is a one-time lifetime allowance with no renewal, so its usage is shown as-is.
	// Pro renews on a rolling monthly cycle (reset server-side by getUserById, not gated
	// behind an analyze call) — `ai_usage_tokens` can still be stale here in the rare case
	// the client hasn't refetched `/me` since the renewal moment, so treat it as 0 locally
	// once the known renewal date has passed rather than showing a leftover count.
	const isPro = currentUser?.subscription_plan === 'pro';
	const quota = currentUser ? resolveQuotaTokens(currentUser.subscription_plan) : null;
	const now = Math.floor(Date.now() / 1000);
	const periodRolledOver = isPro && (currentUser?.subscription_renew_at == null || now >= currentUser.subscription_renew_at);
	const usedTokens = currentUser ? (periodRolledOver ? 0 : currentUser.ai_usage_tokens) : 0;
	const usedPercent = quota ? Math.min(100, (usedTokens / quota) * 100) : 0;
	const hasGlow = Boolean(theme.custom?.gradientGlow);

	return (
		<Box sx={{ mb: 2 }}>
			<Typography variant="h1" sx={{ mb: 2 }}>
				{t('analytics.title')}
			</Typography>

			<Card elevation={2}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
					<DateRangePicker value={dateRange} onChange={onDateRangeChange} />
					{quota !== null && currentUser && (
						<Box>
							<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
								<Typography variant="body2" sx={{ fontWeight: 600 }}>
									{t('analytics.aiCreditsLabel')}
								</Typography>
								<Typography variant="body2" color="text.secondary">
									{t('analytics.tokensUsed', { used: usedTokens.toLocaleString(), quota: quota.toLocaleString() })}
								</Typography>
							</Box>
							<LinearProgress
								variant="determinate"
								value={usedPercent}
								sx={{
									height: 8,
									borderRadius: 4,
									bgcolor: 'action.hover',
									'& .MuiLinearProgress-bar': {
										borderRadius: 4,
										...(hasGlow
											? {
													backgroundImage: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.custom?.gradientAccent})`,
												}
											: { bgcolor: 'primary.main' }),
									},
								}}
							/>
							<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.75 }}>
								<Typography variant="caption" color="text.secondary">
									{isPro && !periodRolledOver && currentUser.subscription_renew_at != null
										? t('analytics.resetsOn', { date: formatResetDate(currentUser.subscription_renew_at) })
										: !isPro
											? t('analytics.oneTimeQuota')
											: null}
								</Typography>
								{!isPro && (
									// Stub entry point for FIN-65 (Upgrade to Pro page) — not wired to a
									// destination yet, just signals the CTA will exist once that's built.
									<Tooltip title={t('analytics.upgradeComingSoon')}>
										<Button size="small" sx={{ minWidth: 'auto', p: 0 }}>
											{t('analytics.upgradeButton')}
										</Button>
									</Tooltip>
								)}
							</Box>
						</Box>
					)}
					<Button variant="contained" fullWidth onClick={onAnalyze} disabled={analyzing}>
						{analyzing ? t('analytics.analyzing') : t('analytics.analyzeButton')}
					</Button>
				</CardContent>
			</Card>
		</Box>
	);
};
