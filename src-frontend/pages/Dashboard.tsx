import AddIcon from '@mui/icons-material/Add';
import { Box, Card, CardContent, CircularProgress, Fab, MenuItem, Select, Typography, useTheme } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpenseBreakdown, RecentTransactions, SummaryCards } from '../components/dashboard';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getDashboardSummary } from '../redux/slices/dashboard/asyncReducers';
import { selectDashboardSummary, selectGetDashboardSummaryInfo } from '../redux/slices/dashboard/dashboardSlice';
import { FetchState } from '../redux/types';
import { formatAmount } from '../utils';

/**
 * Dashboard page - Main view with balance, expense breakdown, and recent transactions
 */
export const Dashboard = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const dispatch = useAppDispatch();

	const summary = useAppSelector(selectDashboardSummary);
	const summaryInfo = useAppSelector(selectGetDashboardSummaryInfo);

	const [selectedMonth, setSelectedMonth] = useState(() => {
		const now = new Date();
		return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
	});

	// Fetch dashboard summary when month changes
	useEffect(() => {
		dispatch(getDashboardSummary(selectedMonth));
	}, [dispatch, selectedMonth]);

	// Calculate summary data for cards
	const summaryData = useMemo(() => {
		if (!summary) {
			return {
				income: {
					label: t('dashboard.income'),
					amount: 0,
					change: 0,
					isPositive: true,
					type: 'income' as const,
					showChange: false,
				},
				expenses: {
					label: t('dashboard.expenses'),
					amount: 0,
					change: 0,
					isPositive: true,
					type: 'expense' as const,
					showChange: false,
				},
				totalBalance: 0,
			};
		}

		// Only show changes if there's meaningful data in the previous month
		// (at least one transaction, or any income/expense amount)
		const hasPreviousData =
			summary.previous_month.transactions_count > 0 ||
			summary.previous_month.income > 0 ||
			summary.previous_month.expenses > 0;

		// For expenses, lower is better, so isPositive logic is inverted
		const expenseChangeIsPositive = summary.changes.expenses_percent <= 0;

		return {
			income: {
				label: t('dashboard.income'),
				amount: summary.current_month.income,
				change: summary.changes.income_percent,
				isPositive: summary.changes.income_percent >= 0,
				type: 'income' as const,
				showChange: hasPreviousData,
			},
			expenses: {
				label: t('dashboard.expenses'),
				amount: summary.current_month.expenses,
				change: Math.abs(summary.changes.expenses_percent),
				isPositive: expenseChangeIsPositive,
				type: 'expense' as const,
				showChange: hasPreviousData,
			},
			totalBalance: summary.current_month.net,
		};
	}, [summary, t]);

	// Transform expense breakdown for chart
	const expenseBreakdown = useMemo(() => {
		if (!summary) return [];

		return summary.expense_breakdown.map((item: any) => ({
			name: item.category_name,
			value: item.amount,
			color: item.category_color || theme.palette.primary.main,
		}));
	}, [summary, theme]);

	// Generate month options (last 12 months)
	const monthOptions = useMemo(() => {
		const options = [];
		const now = new Date();
		for (let i = 0; i < 12; i++) {
			const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
			const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
			const label = date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
			options.push({ value, label });
		}
		return options;
	}, []);

	// Loading state
	if (summaryInfo.status === FetchState.LOADING) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
				<CircularProgress />
			</Box>
		);
	}

	// Error state
	if (summaryInfo.status === FetchState.ERROR) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
				<Typography variant="h6" color="error">
					{summaryInfo.error?.message || t('error.generic')}
				</Typography>
			</Box>
		);
	}

	return (
		<Box sx={{ pb: 2 }}>
			{/* Header with balance and month selector */}
			<Box sx={{ mb: 2 }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
					<Typography variant="h4" fontWeight={700}>
						{t('dashboard.title')}
					</Typography>
					<AddIcon sx={{ fontSize: 28, color: 'text.primary', cursor: 'pointer' }} />
				</Box>

				<Card elevation={2}>
					<CardContent>
						<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
							<Box>
								<Typography variant="body2" color="text.secondary" gutterBottom>
									{t('dashboard.totalBalance')}
								</Typography>
								<Typography variant="h3" fontWeight={700}>
									{formatAmount(summaryData.totalBalance)}
								</Typography>
							</Box>
							<Select
								value={selectedMonth}
								onChange={(e) => setSelectedMonth(e.target.value)}
								size="small"
								sx={{ minWidth: 150 }}
							>
								{monthOptions.map((option) => (
									<MenuItem key={option.value} value={option.value}>
										{option.label}
									</MenuItem>
								))}
							</Select>
						</Box>
					</CardContent>
				</Card>
			</Box>

			{/* Summary Cards */}
			<Box sx={{ mb: 2 }}>
				<SummaryCards income={summaryData.income} expenses={summaryData.expenses} />
			</Box>

			{/* Expense Breakdown Chart */}
			{expenseBreakdown.length > 0 && (
				<Box sx={{ mb: 2 }}>
					<ExpenseBreakdown data={expenseBreakdown} />
				</Box>
			)}

			{/* Recent Transactions */}
			<Box>
				<RecentTransactions transactions={summary?.recent_transactions || []} />
			</Box>

			{/* Floating Action Button for adding transactions */}
			<Fab
				color="primary"
				aria-label="add"
				sx={{
					position: 'fixed',
					bottom: 72, // Above bottom navigation
					right: 16,
				}}
			>
				<AddIcon />
			</Fab>
		</Box>
	);
};
