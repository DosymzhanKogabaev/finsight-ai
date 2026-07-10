import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import { Box, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InsightAnalysisResponse } from '@/shared';
import { AnalyticsPeriodHeader } from '../components/analytics/AnalyticsPeriodHeader';
import { InsightAnalysisDialog } from '../components/analytics/InsightAnalysisDialog';
import { InsightsHistory } from '../components/analytics/InsightsHistory';
import { InsightsResults } from '../components/analytics/InsightsResults';
import { DateRange, dateToInputValue } from '../components/common/DateRangePicker';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { analyzeInsights, getInsightAnalyses } from '../redux/slices/insights/asyncReducers';
import { selectAnalyzeInsightsInfo, selectInsights, selectInsightsHistory } from '../redux/slices/insights/insightsSlice';
import { FetchState } from '../redux/types';

const getDefaultDateRange = (): DateRange => {
	const now = new Date();
	const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
	const from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate(), 0, 0, 0);
	return { from, to };
};

/**
 * Analytics page - AI-generated financial insights for a user-selected period
 */
export const Analytics = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const insights = useAppSelector(selectInsights);
	const analyzeInfo = useAppSelector(selectAnalyzeInsightsInfo);
	const history = useAppSelector(selectInsightsHistory);

	const [dateRange, setDateRange] = useState<DateRange>(getDefaultDateRange);
	const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<InsightAnalysisResponse | null>(null);

	useEffect(() => {
		dispatch(getInsightAnalyses(undefined));
	}, [dispatch]);

	const handleAnalyze = () => {
		dispatch(
			analyzeInsights({
				start: dateToInputValue(dateRange.from),
				end: dateToInputValue(dateRange.to),
			}),
		)
			.unwrap()
			.then(() => {
				// Refresh history so the just-created analysis shows up immediately.
				dispatch(getInsightAnalyses(undefined));
			})
			.catch(() => {
				// Failure is already reflected via analyzeInsightsInfo in redux state.
			});
	};

	const isLoading = analyzeInfo.status === FetchState.LOADING;
	const isQuotaExceeded = analyzeInfo.status === FetchState.ERROR && analyzeInfo.error?.name === 'QuotaExceededException';
	const isGenericError = analyzeInfo.status === FetchState.ERROR && !isQuotaExceeded;

	return (
		<Box sx={{ pb: 2 }}>
			<AnalyticsPeriodHeader
				dateRange={dateRange}
				onDateRangeChange={setDateRange}
				onAnalyze={handleAnalyze}
				analyzing={isLoading}
			/>

			{isLoading && (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
					<CircularProgress />
				</Box>
			)}

			{!isLoading && isQuotaExceeded && (
				<Card elevation={2}>
					<CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 4, gap: 1 }}>
						<HourglassEmptyOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
						<Typography variant="subtitle1">{t('analytics.quotaExceededTitle')}</Typography>
						<Typography variant="body2" color="text.secondary">
							{analyzeInfo.error?.message}
						</Typography>
					</CardContent>
				</Card>
			)}

			{!isLoading && isGenericError && (
				<Card elevation={2}>
					<CardContent sx={{ textAlign: 'center', py: 4 }}>
						<Typography variant="body2" color="error">
							{t('analytics.genericErrorMessage')}
						</Typography>
					</CardContent>
				</Card>
			)}

			{!isLoading && !isQuotaExceeded && !isGenericError && insights && <InsightsResults result={insights} />}

			{!isLoading && !isQuotaExceeded && !isGenericError && !insights && (
				<Card elevation={2}>
					<CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 6, gap: 1 }}>
						<AutoAwesomeOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
						<Typography variant="subtitle1">{t('analytics.emptyStateTitle')}</Typography>
						<Typography variant="body2" color="text.secondary">
							{t('analytics.emptyStateDescription')}
						</Typography>
					</CardContent>
				</Card>
			)}

			<InsightsHistory history={history} onSelect={setSelectedHistoryEntry} />

			<InsightAnalysisDialog analysis={selectedHistoryEntry} onClose={() => setSelectedHistoryEntry(null)} />
		</Box>
	);
};
