import { TransactionResponse } from './transaction';

export type DashboardSummaryResponse = {
	current_month: {
		income: number;
		expenses: number;
		net: number;
		transactions_count: number;
	};
	previous_month: {
		income: number;
		expenses: number;
		net: number;
		transactions_count: number;
	};
	changes: {
		income_percent: number;
		expenses_percent: number;
		net_percent: number;
	};
	expense_breakdown: Array<{
		category_id: number;
		category_name: string;
		category_icon: string | null;
		category_color: string | null;
		amount: number;
		percentage: number;
	}>;
	recent_transactions: TransactionResponse[];
};

export type DashboardSummaryRequest = {
	month: string; // Format: YYYY-MM (e.g., "2024-02")
};
