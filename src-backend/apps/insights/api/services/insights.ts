import { InsightsResult } from '@/shared';
import { buildInsightsInput } from '@/src-backend/apps/insights/api/services/aggregation';
import { saveInsightAnalysis } from '@/src-backend/apps/insights/api/services/history';
import { InsightsGenerationException, QuotaExceededException } from '@/src-backend/apps/insights/exceptions/insights';
import { AppLanguage } from '@/src-backend/apps/common';
import { initDbConnect } from '@/src-backend/db';
import { userSchema } from '@/src-backend/db/schema';
import { eq } from 'drizzle-orm';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
// The SDK's structured-output helper is built against zod/v4 internals specifically —
// a schema built from the classic top-level `zod` import (v3 API) is structurally
// incompatible with it, even though both ship inside the same zod 3.25+ package.
import * as z from 'zod/v4';

// Proposed starting quotas from the business plan (Confluence: FinSight AI — Business Plan, §3/§8).
// Not yet tied to real billing — subscription_plan is flipped manually for anyone testing Pro.
const FREE_QUOTA_TOKENS = 15000;
const PRO_QUOTA_TOKENS = 300000;
const BILLING_PERIOD_SECONDS = 30 * 24 * 60 * 60;

const INSIGHT_TYPE_SCHEMA = z.enum(['spending_change', 'saving_opportunity', 'goal_progress', 'warning', 'positive']);

const INSIGHTS_MODEL_SCHEMA = z.object({
	summary: z.string(),
	insights: z.array(
		z.object({
			type: INSIGHT_TYPE_SCHEMA,
			category: z.string().nullable(),
			message: z.string(),
		}),
	),
	advice: z.string(),
});

const SYSTEM_PROMPT = `You are a financial insights assistant for a personal finance app. Given a JSON summary of a
user's income, expenses, multi-month spending trends, and savings goals, produce concise, specific, non-generic
insights. Reference actual category names, amounts, and trends from the data — interpret them, don't just restate
the raw numbers.

"current_period_summary" and "current_period_transactions" describe the EXACT period the user asked about, which
may be a partial month or span multiple months. "monthly_trend" and "category_trend" are always full calendar
months of broader context and can diverge from the exact period (e.g. a one-week request still gets the full
current month's trend total) — use them to distinguish a real trend from a one-off spike, not as the period's own
totals. Use transaction descriptions when present to add specific, concrete detail (e.g. what kind of purchase
drove a category change), but never invent detail that isn't in the data.

Write all human-readable output text (summary, insights[].message, advice) in the language given by the input's
"language" field (en, ru, or kk). Do NOT translate category names, transaction descriptions, or goal names —
reproduce them exactly as given, even if they are in a different language than the target output language.`;

function resolveQuota(subscriptionPlan: string): number {
	return subscriptionPlan === 'pro' ? PRO_QUOTA_TOKENS : FREE_QUOTA_TOKENS;
}

/**
 * Checks the user's current usage against their tier quota, lazily resetting the
 * counter if the billing period has rolled over. Throws if the quota is already spent.
 */
async function reserveQuota(env: Env, userId: number): Promise<{ usageTokens: number; quota: number }> {
	const db = initDbConnect(env);
	const [user] = await db.select().from(userSchema).where(eq(userSchema.id, userId)).limit(1);

	const quota = resolveQuota(user.subscription_plan);
	const now = Math.floor(Date.now() / 1000);

	let usageTokens = user.ai_usage_tokens;

	if (user.subscription_renew_at === null || now >= user.subscription_renew_at) {
		usageTokens = 0;
		await db
			.update(userSchema)
			.set({ ai_usage_tokens: 0, subscription_renew_at: now + BILLING_PERIOD_SECONDS })
			.where(eq(userSchema.id, userId));
	}

	if (usageTokens >= quota) {
		throw new QuotaExceededException(
			`AI insights quota exceeded for this billing period (${usageTokens}/${quota} tokens). Upgrade to Pro or wait for renewal.`,
		);
	}

	return { usageTokens, quota };
}

async function recordUsage(env: Env, userId: number, newUsageTokens: number): Promise<void> {
	const db = initDbConnect(env);
	await db.update(userSchema).set({ ai_usage_tokens: newUsageTokens }).where(eq(userSchema.id, userId));
}

export async function generateInsights(
	env: Env,
	userId: number,
	startDate: string,
	endDate: string,
	language: AppLanguage,
): Promise<InsightsResult> {
	const { usageTokens } = await reserveQuota(env, userId);

	const input = await buildInsightsInput(env, userId, startDate, endDate, language);

	const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

	const response = await client.messages.parse({
		model: 'claude-haiku-4-5',
		max_tokens: 1024,
		system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
		output_config: { format: zodOutputFormat(INSIGHTS_MODEL_SCHEMA) },
		messages: [{ role: 'user', content: JSON.stringify(input) }],
	});

	if (response.stop_reason === 'refusal' || !response.parsed_output) {
		throw new InsightsGenerationException('The model declined to generate insights for this data.');
	}

	const tokensUsed = response.usage.input_tokens + response.usage.output_tokens;
	await recordUsage(env, userId, usageTokens + tokensUsed);

	const leftoverAmount = input.current_period_summary.income_total - input.current_period_summary.expense_total;

	const result: InsightsResult = {
		period: input.period,
		currency: input.currency,
		summary: response.parsed_output.summary,
		insights: response.parsed_output.insights,
		advice: response.parsed_output.advice,
		leftover_amount: leftoverAmount,
	};

	await saveInsightAnalysis(env, userId, result);

	return result;
}
