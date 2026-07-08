import { DashboardSummaryResponse, TransactionResponse } from '@/shared';
import { AppLanguage, resolveCategoryName } from '@/src-backend/apps/common';
import { initDbConnect } from '@/src-backend/db';

export async function getDashboardSummary(
	env: Env,
	userId: number,
	month: string,
	language: AppLanguage = 'en',
): Promise<DashboardSummaryResponse> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	// Parse month (format: YYYY-MM)
	const [year, monthNum] = month.split('-').map(Number);
	if (!year || !monthNum || monthNum < 1 || monthNum > 12) {
		throw new Error('Invalid month format. Expected YYYY-MM');
	}

	// Calculate date ranges for current and previous month
	const currentFrom = Math.floor(new Date(year, monthNum - 1, 1).getTime() / 1000);
	const currentTo = Math.floor(new Date(year, monthNum, 0, 23, 59, 59).getTime() / 1000);

	const prevMonthDate = new Date(year, monthNum - 2, 1);
	const previousFrom = Math.floor(new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), 1).getTime() / 1000);
	const previousTo = Math.floor(
		new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1, 0, 23, 59, 59).getTime() / 1000,
	);

	// Single query to get current and previous month summary with expense breakdown
	// Uses CTEs (Common Table Expressions) for efficiency
	const summaryQuery = `
		WITH current_summary AS (
			SELECT 
				c.type,
				SUM(t.amount) as total,
				COUNT(*) as count
			FROM transactions t
			INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
			WHERE t.user_id = ?
				AND t.deleted_at IS NULL
				AND t.occurred_at >= ?
				AND t.occurred_at <= ?
				AND (c.user_id = ? OR c.user_id IS NULL)
			GROUP BY c.type
		),
		previous_summary AS (
			SELECT 
				c.type,
				SUM(t.amount) as total,
				COUNT(*) as count
			FROM transactions t
			INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
			WHERE t.user_id = ?
				AND t.deleted_at IS NULL
				AND t.occurred_at >= ?
				AND t.occurred_at <= ?
				AND (c.user_id = ? OR c.user_id IS NULL)
			GROUP BY c.type
		),
		expense_breakdown AS (
			SELECT 
				c.id as category_id,
				c.name as category_name,
				c.icon as category_icon,
				c.color as category_color,
				SUM(t.amount) as total_amount
			FROM transactions t
			INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
			WHERE t.user_id = ?
				AND t.deleted_at IS NULL
				AND t.occurred_at >= ?
				AND t.occurred_at <= ?
				AND c.type = 'expense'
				AND (c.user_id = ? OR c.user_id IS NULL)
			GROUP BY c.id, c.name, c.icon, c.color
			ORDER BY total_amount DESC
		)
		SELECT 
			'current' as period,
			COALESCE((SELECT total FROM current_summary WHERE type = 'income'), 0) as income,
			COALESCE((SELECT total FROM current_summary WHERE type = 'expense'), 0) as expenses,
			COALESCE((SELECT count FROM current_summary WHERE type = 'income'), 0) + 
			COALESCE((SELECT count FROM current_summary WHERE type = 'expense'), 0) as count
		UNION ALL
		SELECT 
			'previous' as period,
			COALESCE((SELECT total FROM previous_summary WHERE type = 'income'), 0) as income,
			COALESCE((SELECT total FROM previous_summary WHERE type = 'expense'), 0) as expenses,
			COALESCE((SELECT count FROM previous_summary WHERE type = 'income'), 0) + 
			COALESCE((SELECT count FROM previous_summary WHERE type = 'expense'), 0) as count
	`;

	const summaryResults = await d1Client
		.prepare(summaryQuery)
		.bind(
			userId,
			currentFrom,
			currentTo,
			userId,
			userId,
			previousFrom,
			previousTo,
			userId,
			userId,
			currentFrom,
			currentTo,
			userId,
		)
		.all<{
			period: 'current' | 'previous';
			income: number;
			expenses: number;
			count: number;
		}>();

	const summaryData = summaryResults.results || [];
	const currentData = summaryData.find((r) => r.period === 'current') || {
		income: 0,
		expenses: 0,
		count: 0,
	};
	const previousData = summaryData.find((r) => r.period === 'previous') || {
		income: 0,
		expenses: 0,
		count: 0,
	};

	// Get expense breakdown
	const breakdownQuery = `
		SELECT
			c.id as category_id,
			c.user_id as category_owner_id,
			c.name as category_name,
			c.icon as category_icon,
			c.color as category_color,
			SUM(t.amount) as total_amount
		FROM transactions t
		INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
		WHERE t.user_id = ?
			AND t.deleted_at IS NULL
			AND t.occurred_at >= ?
			AND t.occurred_at <= ?
			AND c.type = 'expense'
			AND (c.user_id = ? OR c.user_id IS NULL)
		GROUP BY c.id, c.name, c.icon, c.color
		ORDER BY total_amount DESC
	`;

	const breakdownResults = await d1Client.prepare(breakdownQuery).bind(userId, currentFrom, currentTo, userId).all<{
		category_id: number;
		category_owner_id: number | null;
		category_name: string;
		category_icon: string | null;
		category_color: string | null;
		total_amount: number;
	}>();

	const breakdownData = breakdownResults.results || [];
	const totalExpenses = currentData.expenses || 0;

	const expenseBreakdown = breakdownData.map((row) => ({
		category_id: row.category_id,
		category_name: resolveCategoryName(row.category_name, row.category_owner_id, language),
		category_icon: row.category_icon,
		category_color: row.category_color,
		amount: row.total_amount,
		percentage: totalExpenses > 0 ? Math.round((row.total_amount / totalExpenses) * 100) : 0,
	}));

	// Get recent transactions (last 5)
	const recentTransactionsQuery = `
		SELECT
			t.id,
			t.user_id,
			t.category_id,
			t.amount,
			t.currency,
			t.title,
			t.description,
			t.occurred_at,
			t.created_at,
			t.updated_at,
			c.id as category_id_full,
			c.user_id as category_owner_id,
			c.type as category_type,
			c.name as category_name,
			c.icon as category_icon,
			c.color as category_color
		FROM transactions t
		INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
		WHERE t.user_id = ?
			AND t.deleted_at IS NULL
			AND t.occurred_at >= ?
			AND t.occurred_at <= ?
			AND (c.user_id = ? OR c.user_id IS NULL)
			AND c.type IN ('income', 'expense')
		ORDER BY t.occurred_at DESC, t.id DESC
		LIMIT 5
	`;

	const recentResults = await d1Client
		.prepare(recentTransactionsQuery)
		.bind(userId, currentFrom, currentTo, userId)
		.all<{
			id: number;
			user_id: number;
			category_id: number;
			amount: number;
			currency: string;
			title: string;
			description: string | null;
			occurred_at: number;
			created_at: number;
			updated_at: number;
			category_id_full: number;
			category_owner_id: number | null;
			category_type: 'income' | 'expense';
			category_name: string;
			category_icon: string | null;
			category_color: string | null;
		}>();

	const recentTransactions: TransactionResponse[] = (recentResults.results || []).map((row) => ({
		id: row.id,
		user_id: row.user_id,
		category_id: row.category_id,
		category: {
			id: row.category_id_full,
			type: row.category_type,
			name: resolveCategoryName(row.category_name, row.category_owner_id, language),
			icon: row.category_icon,
			color: row.category_color,
		},
		amount: row.amount,
		currency: row.currency,
		title: row.title,
		description: row.description,
		occurred_at: row.occurred_at,
		created_at: row.created_at,
		updated_at: row.updated_at,
	}));

	// Calculate percentage changes
	const calculateChange = (current: number, previous: number): number => {
		if (previous === 0) {
			return current > 0 ? 100 : 0;
		}

		return Math.round(((current - previous) / previous) * 100);
	};

	const currentIncome = currentData.income || 0;
	const currentExpenses = currentData.expenses || 0;
	const currentNet = currentIncome - currentExpenses;

	const previousIncome = previousData.income || 0;
	const previousExpenses = previousData.expenses || 0;
	const previousNet = previousIncome - previousExpenses;

	return {
		current_month: {
			income: currentIncome,
			expenses: currentExpenses,
			net: currentNet,
			transactions_count: currentData.count || 0,
		},
		previous_month: {
			income: previousIncome,
			expenses: previousExpenses,
			net: previousNet,
			transactions_count: previousData.count || 0,
		},
		changes: {
			income_percent: calculateChange(currentIncome, previousIncome),
			expenses_percent: calculateChange(currentExpenses, previousExpenses),
			net_percent: calculateChange(currentNet, previousNet),
		},
		expense_breakdown: expenseBreakdown,
		recent_transactions: recentTransactions,
	};
}
