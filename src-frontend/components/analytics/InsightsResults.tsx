import TipsAndUpdatesOutlinedIcon from '@mui/icons-material/TipsAndUpdatesOutlined';
import { Box, Card, CardContent, Divider, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InsightsResult } from '@/shared';
import { formatAmount } from '../../utils';
import { InsightCard } from './InsightCard';

interface InsightsResultsProps {
	result: InsightsResult;
}

export const InsightsResults = ({ result }: InsightsResultsProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const hasGlow = Boolean(theme.custom?.gradientGlow);

	// leftover_amount/backend amounts here are already in major currency units
	// (converted server-side for the LLM prompt), unlike the rest of the app's
	// minor-units convention — multiply back up before reusing formatAmount().
	const leftoverFormatted = formatAmount(Math.round(result.leftover_amount * 100), {
		currency: result.currency,
		showSign: true,
	});

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
			<Card elevation={2} sx={{ ...theme.custom?.gradientGlow }}>
				<CardContent>
					<Typography
						variant="subtitle2"
						color={hasGlow ? 'rgba(255,255,255,0.85)' : 'text.secondary'}
						gutterBottom
					>
						{result.period.label}
					</Typography>
					<Typography variant="body1">{result.summary}</Typography>
				</CardContent>
			</Card>

			{result.insights.length > 0 && (
				<Card elevation={2}>
					<CardContent sx={{ py: 1 }}>
						{result.insights.map((insight, index) => (
							<Box key={index}>
								<InsightCard insight={insight} />
								{index < result.insights.length - 1 && <Divider />}
							</Box>
						))}
					</CardContent>
				</Card>
			)}

			<Card elevation={2} sx={{ bgcolor: `${theme.palette.info.main}0F` }}>
				<CardContent sx={{ display: 'flex', gap: 1.5 }}>
					<TipsAndUpdatesOutlinedIcon sx={{ color: theme.palette.info.main, fontSize: 22 }} />
					<Box>
						<Typography variant="subtitle2" color="text.secondary" gutterBottom>
							{t('analytics.adviceLabel')}
						</Typography>
						<Typography variant="body2">{result.advice}</Typography>
					</Box>
				</CardContent>
			</Card>

			<Card elevation={2}>
				<CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Typography variant="body2" color="text.secondary">
						{t('analytics.leftoverAmountLabel')}
					</Typography>
					<Typography variant="h6" color={result.leftover_amount >= 0 ? 'success.main' : 'error.main'}>
						{leftoverFormatted}
					</Typography>
				</CardContent>
			</Card>
		</Box>
	);
};
