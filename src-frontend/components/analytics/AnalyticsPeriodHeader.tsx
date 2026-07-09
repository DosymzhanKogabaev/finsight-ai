import { Box, Button, Card, CardContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { DateRange, DateRangePicker } from '../common/DateRangePicker';

interface AnalyticsPeriodHeaderProps {
	dateRange: DateRange;
	onDateRangeChange: (range: DateRange) => void;
	onAnalyze: () => void;
	analyzing: boolean;
}

export const AnalyticsPeriodHeader = ({ dateRange, onDateRangeChange, onAnalyze, analyzing }: AnalyticsPeriodHeaderProps) => {
	const { t } = useTranslation();

	return (
		<Box sx={{ mb: 2 }}>
			<Typography variant="h1" sx={{ mb: 2 }}>
				{t('analytics.title')}
			</Typography>

			<Card elevation={2}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
					<DateRangePicker value={dateRange} onChange={onDateRangeChange} />
					<Button variant="contained" fullWidth onClick={onAnalyze} disabled={analyzing}>
						{analyzing ? t('analytics.analyzing') : t('analytics.analyzeButton')}
					</Button>
				</CardContent>
			</Card>
		</Box>
	);
};
