export type MonthlyTrendEntry = {
	month: string; // YYYY-MM
	income_total: number;
	expense_total: number;
};

export type CategoryTrendEntry = {
	name: string;
	type: 'income' | 'expense';
	// Aligned with the months in `monthly_trend`, oldest first. Zero-filled for months with no activity.
	monthly_amounts: number[];
};

export type InsightsTransaction = {
	date: string; // YYYY-MM-DD
	category: string;
	amount: number;
	description: string | null;
};

export type InsightsGoal = {
	name: string;
	target_amount: number;
	current_amount: number;
	target_date: string | null; // YYYY-MM-DD
};

export type InsightsInputPayload = {
	language: 'en' | 'ru' | 'kk';
	currency: string;
	period: {
		start: string; // YYYY-MM-DD
		end: string; // YYYY-MM-DD
		label: string; // e.g. "June 2026"
	};
	monthly_trend: MonthlyTrendEntry[];
	category_trend: CategoryTrendEntry[];
	current_period_transactions: InsightsTransaction[];
	goals: InsightsGoal[];
};
