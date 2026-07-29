import { Box, useTheme } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	ApertureDashboardHeader,
	DashboardHeader,
	ExpenseBreakdown,
	KnowledgeBaseTeaser,
	RecentTransactions,
	SummaryCards,
} from '../components/dashboard';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getDashboardSummary } from '../redux/slices/dashboard/asyncReducers';
import { selectDashboardSummary, selectGetDashboardSummaryInfo } from '../redux/slices/dashboard/dashboardSlice';
import { CreateTransactionButton } from '../components/dashboard/CreateTransactionButton';
import { useTheme as useAppTheme } from '../providers/ThemeProvider';

/**
 * Dashboard page - Main view with balance, expense breakdown, and recent transactions
 */
export const Dashboard = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const { skin } = useAppTheme();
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

	return (
		<PageStateHandler fetchInfo={summaryInfo}>
			<Box sx={{ pb: 2 }}>
				{/* Header with balance and month selector */}
				{skin === 'aperture' ? (
					<ApertureDashboardHeader
						totalBalance={summaryData.totalBalance}
						income={summaryData.income.amount}
						expenses={summaryData.expenses.amount}
						selectedMonth={selectedMonth}
						onMonthChange={setSelectedMonth}
					/>
				) : (
					<>
						<DashboardHeader
							totalBalance={summaryData.totalBalance}
							selectedMonth={selectedMonth}
							onMonthChange={setSelectedMonth}
						/>

						{/* Summary Cards */}
						<Box sx={{ mb: 2 }}>
							<SummaryCards income={summaryData.income} expenses={summaryData.expenses} />
						</Box>
					</>
				)}

				{/* Expense Breakdown Chart */}
				{expenseBreakdown.length > 0 && (
					<Box sx={{ mb: 2 }}>
						<ExpenseBreakdown data={expenseBreakdown} />
					</Box>
				)}
				<RecentTransactions
					transactions={summary?.recent_transactions || []}
					onTransactionSaved={async () => {
						// Refetch dashboard summary to get updated recent transactions
						await dispatch(getDashboardSummary(selectedMonth)).unwrap();
					}}
				/>
				<Box sx={{ mt: 2 }}>
					<KnowledgeBaseTeaser />
				</Box>
				<CreateTransactionButton selectedMonth={selectedMonth} />
			</Box>
		</PageStateHandler>
	);
};
