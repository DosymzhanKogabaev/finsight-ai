/**
 * Founder-only CLI (FIN-60): drafts a Knowledge Base article with Claude,
 * given a topic and category, in all three app languages (en/ru/kk) at once
 * so they stay structurally in sync. Prints/saves a draft directory for
 * manual review — financial content needs a human accuracy check before
 * anything is published, so this never writes to the database directly
 * (see publishArticle.ts for that step).
 *
 * Usage:
 *   npm run kb:draft -- --topic "Building a 3-month emergency fund" --category saving [--premium]
 */
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
// See insights.ts for why this needs the zod/v4 import specifically.
import * as z from 'zod/v4';
import path from 'node:path';
import { ARTICLE_CATEGORIES, ArticleCategory } from './shared/categories';
import { ArticleDraft, writeArticleDraftDir } from './shared/articleDraft';
import { loadDevVars } from './shared/env';

const DRAFTS_DIR = path.join(process.cwd(), 'scripts/drafts');

const LOCALIZED_CONTENT_SCHEMA = z.object({
	title: z.string(),
	body: z.string(),
});

// reading_time_minutes is deliberately NOT asked of the model — it reliably
// over-estimates (every draft came back "4" regardless of actual length).
// It's computed from the English word count instead, see estimateReadingTime.
const DRAFT_SCHEMA = z.object({
	slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug must be lowercase, hyphen-separated'),
	en: LOCALIZED_CONTENT_SCHEMA,
	ru: LOCALIZED_CONTENT_SCHEMA,
	kk: LOCALIZED_CONTENT_SCHEMA,
});

const WORDS_PER_MINUTE = 200;

function estimateReadingTime(englishBody: string): number {
	const words = englishBody.trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

const SYSTEM_PROMPT = `You are drafting a short article for FinSight AI's Financial Literacy Knowledge Base, a
personal finance app's in-app reading library. The app supports English, Russian, and Kazakh — write the
SAME article in all three, not literal word-for-word translations: adapt phrasing naturally per language
while keeping identical structure (the same subheadings, the same bullet points, the same facts and
numbers) across all three so they stay in sync with each other.

Body formatting — this is the ONLY markdown the reader supports, use nothing else (no links, numbered
lists, code blocks, nested lists, or headings other than the one level below), and it applies identically
in every language:
- Plain paragraphs, separated by a blank line.
- At most one or two "## Subheading" lines to break up longer articles.
- "- " bullet list items where a list is genuinely clearer than prose.
- "**bold**" for the handful of terms/phrases that most deserve emphasis — don't overuse it.

AUDIENCE AND JURISDICTION — this is Kazakhstan, not the United States. Get this right:
- Money examples use tenge (₸), never dollars or euros. Use realistic Kazakhstani figures — a monthly
  salary is in the hundreds of thousands of tenge (e.g. ₸450,000), not a dollar-sized number relabelled
  with a ₸ sign. Keep the SAME tenge figures across all three languages.
- Do not reference US-specific institutions or products: no FICO scores, IRS, 401(k), Roth/IRA, FDIC,
  W-2/1099, Social Security. Prefer locally meaningful equivalents or keep it generic.
- Well-known international reference points (the S&P 500 as an example of an index, global market
  averages) are fine — just don't present US rules, rates, or agencies as the reader's own system.

KAZAKH TAX RULES — a new Tax Code took effect on 1 January 2026 and changed these. Your training data
likely predates it, so trust the following over what you recall, and never describe pre-2026 rules as
current:
- Individual income tax is PROGRESSIVE, not flat: a lower rate applies up to an annual threshold and a
  higher rate applies only to income above it. (Do not say Kazakhstan has a single flat rate.)
- Only the portion above the threshold is taxed at the higher rate — crossing it never re-taxes income
  already below it.
- Still deductible: a basic monthly deduction, mandatory pension contributions, and mandatory social
  health insurance contributions. Certain categories (e.g. disability groups, war veterans) get an
  additional social deduction.
- ABOLISHED from 1 January 2026 — never tell a reader they can claim these: mortgage interest relief,
  medical expense deductions, and deductions for voluntary pension contributions.
- Do NOT print the actual statutory numbers — no rate percentages, no MCI thresholds, no deduction
  limits, no contribution percentages. They are re-set periodically and would go stale in the article.
  Explain the mechanism, use clearly illustrative round tenge figures where an example helps, and tell
  the reader to check the current official figures.

Content: concise, accurate, and specific to the given topic. No filler, no restating the topic as an
intro sentence, no "consult a financial advisor" hedging unless the topic genuinely warrants a disclaimer.
Write for a financially-literate-but-not-expert reader.

slug: lowercase, hyphen-separated, derived from the ENGLISH title only (shared across all three languages
as the article's URL identifier).`;

interface ParsedArgs {
	topic: string;
	category: ArticleCategory;
	premium: boolean;
}

function parseArgs(): ParsedArgs {
	const args = process.argv.slice(2);
	const get = (flag: string) => {
		const index = args.indexOf(flag);
		return index === -1 ? undefined : args[index + 1];
	};

	const topic = get('--topic');
	const category = get('--category');
	const premium = args.includes('--premium');

	if (!topic) {
		throw new Error('Missing --topic "..."');
	}
	if (!category || !ARTICLE_CATEGORIES.includes(category as ArticleCategory)) {
		throw new Error(`Missing or invalid --category (one of: ${ARTICLE_CATEGORIES.join(', ')})`);
	}

	return { topic, category: category as ArticleCategory, premium };
}

async function main() {
	const { topic, category, premium } = parseArgs();

	loadDevVars();
	if (!process.env.ANTHROPIC_API_KEY) {
		throw new Error('ANTHROPIC_API_KEY not found in .dev.vars');
	}

	// Generating three languages in one response is a long request — the SDK's
	// default timeout tripped repeatedly when drafting articles back to back.
	const client = new Anthropic({
		apiKey: process.env.ANTHROPIC_API_KEY,
		timeout: 10 * 60 * 1000,
		maxRetries: 4,
	});

	console.log(`Drafting "${topic}" (${category}) in en/ru/kk...`);

	const response = await client.messages.parse({
		model: 'claude-opus-4-8',
		max_tokens: 4096,
		system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
		output_config: { format: zodOutputFormat(DRAFT_SCHEMA) },
		messages: [{ role: 'user', content: `Category: ${category}\nTopic: ${topic}` }],
	});

	if (response.stop_reason === 'refusal' || !response.parsed_output) {
		console.error('The model declined to draft this article.');
		process.exit(1);
	}

	const { slug, en, ru, kk } = response.parsed_output;

	const draft: ArticleDraft = {
		slug,
		category,
		reading_time_minutes: estimateReadingTime(en.body),
		is_premium: premium,
		content: { en, ru, kk },
	};

	const outDir = path.join(DRAFTS_DIR, slug);
	writeArticleDraftDir(outDir, draft);

	console.log(`\nDraft written to ${outDir}/`);
	console.log('Review/edit meta.json and en.md/ru.md/kk.md, then publish with:');
	console.log(`  npm run kb:publish -- ${outDir}`);
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
