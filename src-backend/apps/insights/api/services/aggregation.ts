import { CategoryTrendEntry, InsightsInputPayload, InsightsGoal, InsightsTransaction, MonthlyTrendEntry } from '@/shared';
import { getUserById } from '@/src-backend/apps/auth/api/services/user';
import { AppLanguage, BadRequestException, resolveCategoryName } from '@/src-backend/apps/common';
import { initDbConnect } from '@/src-backend/db';

const TREND_MONTHS = 6;
const MAX_RANGE_DAYS = 366;
const MAX_TRANSACTIONS = 500;

const MONTH_LABELS: Record<AppLanguage, string[]> = {
	en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
	ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
	kk: ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'],
};

function parseDateString(value: string): { year: number; month: number; day: number } {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) {
		throw new BadRequestException('Invalid date format. Expected YYYY-MM-DD');
	}
	return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function parseDateRange(startDate: string, endDate: string): { start: number; end: number } {
	const startParts = parseDateString(startDate);
	const endParts = parseDateString(endDate);

	const start = Math.floor(new Date(startParts.year, startParts.month - 1, startParts.day, 0, 0, 0).getTime() / 1000);
	const end = Math.floor(new Date(endParts.year, endParts.month - 1, endParts.day, 23, 59, 59).getTime() / 1000);

	if (start > end) {
		throw new BadRequestException('start date must not be after end date');
	}

	const rangeDays = (end - start) / (24 * 60 * 60);
	if (rangeDays > MAX_RANGE_DAYS) {
		throw new BadRequestException(`Date range too large. Maximum is ${MAX_RANGE_DAYS} days`);
	}

	return { start, end };
}

function shiftMonth(year: number, monthNum: number, delta: number): { year: number; monthNum: number } {
	const d = new Date(year, monthNum - 1 + delta, 1);
	return { year: d.getFullYear(), monthNum: d.getMonth() + 1 };
}

function monthKey(year: number, monthNum: number): string {
	return `${year}-${String(monthNum).padStart(2, '0')}`;
}

function monthBounds(year: number, monthNum: number): { start: number; end: number } {
	return {
		start: Math.floor(new Date(year, monthNum - 1, 1).getTime() / 1000),
		end: Math.floor(new Date(year, monthNum, 0, 23, 59, 59).getTime() / 1000),
	};
}

function toDateString(unixSeconds: number): string {
	return new Date(unixSeconds * 1000).toISOString().slice(0, 10);
}

function toMajorUnits(minorUnits: number): number {
	return Math.round(minorUnits) / 100;
}

/**
 * "July 2026" when the range is exactly a full calendar month, otherwise a
 * spelled-out range like "July 1 - 15, 2026" or "June 15 - July 15, 2026".
 */
function formatPeriodLabel(startUnix: number, endUnix: number, language: AppLanguage): string {
	const start = new Date(startUnix * 1000);
	const end = new Date(endUnix * 1000);
	const startYear = start.getFullYear();
	const startMonth = start.getMonth() + 1;
	const endYear = end.getFullYear();
	const endMonth = end.getMonth() + 1;

	if (startYear === endYear && startMonth === endMonth) {
		const wholeMonth = monthBounds(startYear, startMonth);
		if (startUnix === wholeMonth.start && endUnix === wholeMonth.end) {
			return `${MONTH_LABELS[language][startMonth - 1]} ${startYear}`;
		}
	}

	const startLabel = `${MONTH_LABELS[language][startMonth - 1]} ${start.getDate()}`;
	const endLabel =
		startYear === endYear && startMonth === endMonth
			? `${end.getDate()}, ${endYear}`
			: `${MONTH_LABELS[language][endMonth - 1]} ${end.getDate()}, ${endYear}`;

	return `${startLabel} - ${endLabel}`;
}

export async function buildInsightsInput(
	env: Env,
	userId: number,
	startDate: string,
	endDate: string,
	language: AppLanguage,
): Promise<InsightsInputPayload> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const selected = parseDateRange(startDate, endDate);

	// Trend context is always calendar-month-based, anchored to the month containing
	// `end` — decoupled from the exact range so a short custom window (e.g. "last week")
	// still gets the same 6-month trend context a whole-month selection would.
	const endDateObj = new Date(selected.end * 1000);
	const year = endDateObj.getFullYear();
	const monthNum = endDateObj.getMonth() + 1;

	const trendStart = shiftMonth(year, monthNum, -(TREND_MONTHS - 1));
	const trendWindowStart = monthBounds(trendStart.year, trendStart.monthNum).start;
	const trendWindowEnd = monthBounds(year, monthNum).end;

	const monthKeys: string[] = [];
	for (let i = TREND_MONTHS - 1; i >= 0; i--) {
		const { year: y, monthNum: m } = shiftMonth(year, monthNum, -i);
		monthKeys.push(monthKey(y, m));
	}

	const [user, trendResults, summaryResults, transactionResults, goalResults] = await Promise.all([
		getUserById(env, userId),
		d1Client
			.prepare(
				`
				SELECT
					strftime('%Y-%m', t.occurred_at, 'unixepoch') as month,
					c.id as category_id,
					c.user_id as category_owner_id,
					c.name as category_name,
					c.type as type,
					SUM(t.amount) as total
				FROM transactions t
				INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
				WHERE t.user_id = ?
					AND t.deleted_at IS NULL
					AND t.occurred_at >= ?
					AND t.occurred_at <= ?
					AND c.type IN ('income', 'expense')
					AND (c.user_id = ? OR c.user_id IS NULL)
				GROUP BY month, c.id, c.user_id, c.name, c.type
			`,
			)
			.bind(userId, trendWindowStart, trendWindowEnd, userId)
			.all<{
				month: string;
				category_id: number;
				category_owner_id: number | null;
				category_name: string;
				type: 'income' | 'expense';
				total: number;
			}>(),
		// Unbounded aggregate for the exact requested period - independent of the
		// MAX_TRANSACTIONS cap below, so totals stay correct even if the detailed
		// transaction list is truncated.
		d1Client
			.prepare(
				`
				SELECT
					c.type as type,
					SUM(t.amount) as total
				FROM transactions t
				INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
				WHERE t.user_id = ?
					AND t.deleted_at IS NULL
					AND t.occurred_at >= ?
					AND t.occurred_at <= ?
					AND c.type IN ('income', 'expense')
					AND (c.user_id = ? OR c.user_id IS NULL)
				GROUP BY c.type
			`,
			)
			.bind(userId, selected.start, selected.end, userId)
			.all<{ type: 'income' | 'expense'; total: number }>(),
		d1Client
			.prepare(
				`
				SELECT
					t.occurred_at,
					c.name as category_name,
					c.user_id as category_owner_id,
					t.amount,
					t.description
				FROM transactions t
				INNER JOIN categories c ON t.category_id = c.id AND c.deleted_at IS NULL
				WHERE t.user_id = ?
					AND t.deleted_at IS NULL
					AND t.occurred_at >= ?
					AND t.occurred_at <= ?
					AND c.type IN ('income', 'expense')
					AND (c.user_id = ? OR c.user_id IS NULL)
				ORDER BY t.occurred_at ASC
				LIMIT ?
			`,
			)
			.bind(userId, selected.start, selected.end, userId, MAX_TRANSACTIONS)
			.all<{
				occurred_at: number;
				category_name: string;
				category_owner_id: number | null;
				amount: number;
				description: string | null;
			}>(),
		d1Client
			.prepare(
				`
				SELECT
					c.name as category_name,
					g.target_amount,
					g.target_date,
					COALESCE(
						(SELECT SUM(t.amount) FROM transactions t WHERE t.category_id = g.category_id AND t.deleted_at IS NULL),
						0
					) as current_amount
				FROM goals g
				INNER JOIN categories c ON c.id = g.category_id AND c.deleted_at IS NULL
				WHERE g.user_id = ? AND g.status = 'active' AND g.deleted_at IS NULL
			`,
			)
			.bind(userId)
			.all<{
				category_name: string;
				target_amount: number;
				target_date: number | null;
				current_amount: number;
			}>(),
	]);

	// --- monthly_trend + category_trend, derived from the same grouped rows ---
	const trendRows = trendResults.results || [];

	const monthlyTotals = new Map<string, { income_total: number; expense_total: number }>();
	for (const key of monthKeys) {
		monthlyTotals.set(key, { income_total: 0, expense_total: 0 });
	}

	const categoryTrendMap = new Map<number, { name: string; type: 'income' | 'expense'; amountsByMonth: Map<string, number> }>();

	for (const row of trendRows) {
		const monthTotals = monthlyTotals.get(row.month);
		if (monthTotals) {
			if (row.type === 'income') {
				monthTotals.income_total += toMajorUnits(row.total);
			} else {
				monthTotals.expense_total += toMajorUnits(row.total);
			}
		}

		if (!categoryTrendMap.has(row.category_id)) {
			categoryTrendMap.set(row.category_id, {
				name: resolveCategoryName(row.category_name, row.category_owner_id, language),
				type: row.type,
				amountsByMonth: new Map(),
			});
		}
		categoryTrendMap.get(row.category_id)!.amountsByMonth.set(row.month, toMajorUnits(row.total));
	}

	const monthly_trend: MonthlyTrendEntry[] = monthKeys.map((key) => ({
		month: key,
		income_total: monthlyTotals.get(key)?.income_total ?? 0,
		expense_total: monthlyTotals.get(key)?.expense_total ?? 0,
	}));

	const category_trend: CategoryTrendEntry[] = Array.from(categoryTrendMap.values()).map((entry) => ({
		name: entry.name,
		type: entry.type,
		monthly_amounts: monthKeys.map((key) => entry.amountsByMonth.get(key) ?? 0),
	}));

	// --- exact totals for the requested period (unbounded by MAX_TRANSACTIONS) ---
	const current_period_summary = { income_total: 0, expense_total: 0 };
	for (const row of summaryResults.results || []) {
		if (row.type === 'income') {
			current_period_summary.income_total += toMajorUnits(row.total);
		} else {
			current_period_summary.expense_total += toMajorUnits(row.total);
		}
	}

	// --- current period transactions (raw, with descriptions) ---
	const current_period_transactions: InsightsTransaction[] = (transactionResults.results || []).map((row) => ({
		date: toDateString(row.occurred_at),
		category: resolveCategoryName(row.category_name, row.category_owner_id, language),
		amount: toMajorUnits(row.amount),
		description: row.description,
	}));

	// --- active goals ---
	const goals: InsightsGoal[] = (goalResults.results || []).map((row) => ({
		name: row.category_name, // goal categories are always user-owned, never JSON-encoded
		target_amount: toMajorUnits(row.target_amount),
		current_amount: toMajorUnits(row.current_amount),
		target_date: row.target_date !== null ? toDateString(row.target_date) : null,
	}));

	return {
		language,
		currency: user.currency,
		period: {
			start: toDateString(selected.start),
			end: toDateString(selected.end),
			label: formatPeriodLabel(selected.start, selected.end, language),
		},
		current_period_summary,
		monthly_trend,
		category_trend,
		current_period_transactions,
		goals,
	};
}
