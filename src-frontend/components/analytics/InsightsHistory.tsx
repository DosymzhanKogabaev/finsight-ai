import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { InsightAnalysisResponse } from '@/shared';

interface InsightsHistoryProps {
	history: InsightAnalysisResponse[];
	onSelect: (analysis: InsightAnalysisResponse) => void;
}

const formatDate = (unixSeconds: number): string => {
	return new Date(unixSeconds * 1000).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const InsightsHistory = ({ history, onSelect }: InsightsHistoryProps) => {
	const { t } = useTranslation();

	if (history.length === 0) {
		return (
			<Box sx={{ mt: 2 }}>
				<Typography variant="subtitle1" sx={{ mb: 1 }}>
					{t('analytics.historyTitle')}
				</Typography>
				<Card elevation={2}>
					<CardContent sx={{ textAlign: 'center', py: 3 }}>
						<Typography variant="body2" color="text.secondary">
							{t('analytics.noHistory')}
						</Typography>
					</CardContent>
				</Card>
			</Box>
		);
	}

	return (
		<Box sx={{ mt: 2 }}>
			<Typography variant="subtitle1" sx={{ mb: 1 }}>
				{t('analytics.historyTitle')}
			</Typography>
			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
				{history.map((analysis) => (
					<Card
						key={analysis.id}
						elevation={2}
						sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
						onClick={() => onSelect(analysis)}
					>
						<CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
							<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
								<Typography variant="body2" fontWeight={600}>
									{analysis.period.label}
								</Typography>
								<Typography variant="caption" color="text.secondary">
									{formatDate(analysis.created_at)}
								</Typography>
							</Box>
							<Typography
								variant="body2"
								color="text.secondary"
								sx={{
									overflow: 'hidden',
									textOverflow: 'ellipsis',
									display: '-webkit-box',
									WebkitLineClamp: 2,
									WebkitBoxOrient: 'vertical',
								}}
							>
								{analysis.summary}
							</Typography>
						</CardContent>
					</Card>
				))}
			</Box>
		</Box>
	);
};
