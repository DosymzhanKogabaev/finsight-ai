import { Insight, InsightAnalysisResponse, InsightsResult } from '@/shared';
import { initDbConnect } from '@/src-backend/db';

const DEFAULT_HISTORY_LIMIT = 20;
const MAX_HISTORY_LIMIT = 100;

function toMinorUnits(majorUnits: number): number {
	return Math.round(majorUnits * 100);
}

function toMajorUnits(minorUnits: number): number {
	return Math.round(minorUnits) / 100;
}

/**
 * Persists a generated analysis for history. Never throws — a failure here
 * shouldn't take away a result the caller already spent quota to generate.
 */
export async function saveInsightAnalysis(env: Env, userId: number, result: InsightsResult): Promise<void> {
	try {
		const db = initDbConnect(env);
		const d1Client = db.$client;

		await d1Client
			.prepare(
				`
				INSERT INTO insight_analyses (
					user_id, period_start, period_end, period_label,
					currency, summary, insights, advice, leftover_amount,
					created_at
				)
				VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, unixepoch())
			`,
			)
			.bind(
				userId,
				result.period.start,
				result.period.end,
				result.period.label,
				result.currency,
				result.summary,
				JSON.stringify(result.insights),
				result.advice,
				toMinorUnits(result.leftover_amount),
			)
			.run();
	} catch (error) {
		console.error('Failed to persist insight analysis:', error);
	}
}

export async function getInsightAnalyses(env: Env, userId: number, limit: number = DEFAULT_HISTORY_LIMIT): Promise<InsightAnalysisResponse[]> {
	const db = initDbConnect(env);
	const d1Client = db.$client;

	const cappedLimit = Math.min(Math.max(1, limit), MAX_HISTORY_LIMIT);

	const results = await d1Client
		.prepare(
			`
			SELECT
				id, period_start, period_end, period_label,
				currency, summary, insights, advice, leftover_amount, created_at
			FROM insight_analyses
			WHERE user_id = ? AND deleted_at IS NULL
			ORDER BY created_at DESC
			LIMIT ?
		`,
		)
		.bind(userId, cappedLimit)
		.all<{
			id: number;
			period_start: string;
			period_end: string;
			period_label: string;
			currency: string;
			summary: string;
			insights: string;
			advice: string;
			leftover_amount: number;
			created_at: number;
		}>();

	return (results.results || []).map((row) => ({
		id: row.id,
		created_at: row.created_at,
		period: {
			start: row.period_start,
			end: row.period_end,
			label: row.period_label,
		},
		currency: row.currency,
		summary: row.summary,
		insights: JSON.parse(row.insights) as Insight[],
		advice: row.advice,
		leftover_amount: toMajorUnits(row.leftover_amount),
	}));
}
