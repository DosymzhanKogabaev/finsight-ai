import { Box, Button, Card, CardContent, Typography } from '@mui/material';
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

export const AnalyticsPeriodHeader = ({ dateRange, onDateRangeChange, onAnalyze, analyzing }: AnalyticsPeriodHeaderProps) => {
	const { t } = useTranslation();
	const currentUser = useAppSelector(selectCurrentUser);

	// Quota resets lazily server-side (on the next analyze call after the
	// billing period rolls over), so `ai_usage_tokens` can be stale here if the
	// renewal date has already passed — treat it as 0 in that case rather than
	// showing a leftover count from the previous period.
	const quota = currentUser ? resolveQuotaTokens(currentUser.subscription_plan) : null;
	const now = Math.floor(Date.now() / 1000);
	const periodRolledOver = currentUser?.subscription_renew_at == null || now >= currentUser.subscription_renew_at;
	const usedTokens = currentUser && !periodRolledOver ? currentUser.ai_usage_tokens : 0;

	return (
		<Box sx={{ mb: 2 }}>
			<Typography variant="h1" sx={{ mb: 2 }}>
				{t('analytics.title')}
			</Typography>

			<Card elevation={2}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
					<DateRangePicker value={dateRange} onChange={onDateRangeChange} />
					{quota !== null && (
						<Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
							{t('analytics.tokensUsed', {
								used: usedTokens.toLocaleString(),
								quota: quota.toLocaleString(),
							})}
						</Typography>
					)}
					<Button variant="contained" fullWidth onClick={onAnalyze} disabled={analyzing}>
						{analyzing ? t('analytics.analyzing') : t('analytics.analyzeButton')}
					</Button>
				</CardContent>
			</Card>
		</Box>
	);
};
