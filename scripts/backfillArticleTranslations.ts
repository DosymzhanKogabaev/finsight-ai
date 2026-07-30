/**
 * One-off founder utility (FIN-60 i18n follow-up): backfills articles that
 * predate per-locale content (plain English title/body) by translating them
 * into ru/kk and rewriting the row into the same JSON-blob-per-locale format
 * draftArticle.ts/publishArticle.ts now produce. Idempotent — skips rows
 * whose title already parses as JSON (already localized).
 *
 * Usage:
 *   npm run kb:backfill-translations [-- --remote]
 */
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
// See insights.ts for why this needs the zod/v4 import specifically.
import * as z from 'zod/v4';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadDevVars } from './shared/env';

const TRANSLATION_SCHEMA = z.object({
	ru: z.object({ title: z.string(), body: z.string() }),
	kk: z.object({ title: z.string(), body: z.string() }),
});

const SYSTEM_PROMPT = `Translate the following FinSight AI Financial Literacy Knowledge Base article from
English into Russian and Kazakh. Adapt naturally per language rather than translating word-for-word, but
preserve the exact same structure: the same "## " subheadings (translated), the same "- " bullet points,
the same "**bold**" spans, and the same facts, numbers, and examples — don't localize currency amounts or
substitute different examples.`;

interface ArticleRow {
	id: number;
	title: string;
	body: string;
}

function isAlreadyLocalized(rawTitle: string): boolean {
	try {
		JSON.parse(rawTitle);
		return true;
	} catch {
		return false;
	}
}

function sqlEscape(value: string): string {
	return value.replace(/'/g, "''");
}

function runWranglerCapture(args: string[]): string {
	return execFileSync('npx', ['wrangler', ...args], { encoding: 'utf-8' });
}

function runWranglerInherit(args: string[]): void {
	execFileSync('npx', ['wrangler', ...args], { stdio: 'inherit' });
}

async function main() {
	const remote = process.argv.includes('--remote');
	const dbFlag = remote ? '--remote' : '--local';

	loadDevVars();
	if (!process.env.ANTHROPIC_API_KEY) {
		throw new Error('ANTHROPIC_API_KEY not found in .dev.vars');
	}

	const selectOutput = runWranglerCapture([
		'd1',
		'execute',
		'finsight-ai-db',
		dbFlag,
		'--json',
		'--command',
		'SELECT id, title, body FROM articles WHERE deleted_at IS NULL',
	]);
	const [{ results }] = JSON.parse(selectOutput) as [{ results: ArticleRow[] }];

	const pending = results.filter((row) => !isAlreadyLocalized(row.title));
	if (pending.length === 0) {
		console.log('Nothing to backfill — every article already has per-locale content.');
		return;
	}

	console.log(`Backfilling translations for ${pending.length} article(s) on ${remote ? 'REMOTE' : 'local'} D1...`);
	const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

	for (const row of pending) {
		console.log(`  - [${row.id}] ${row.title}`);

		const response = await client.messages.parse({
			model: 'claude-opus-4-8',
			max_tokens: 4096,
			system: [{ type: 'text', text: SYSTEM_PROMPT }],
			output_config: { format: zodOutputFormat(TRANSLATION_SCHEMA) },
			messages: [{ role: 'user', content: `Title: ${row.title}\n\nBody:\n${row.body}` }],
		});

		if (response.stop_reason === 'refusal' || !response.parsed_output) {
			console.error(`    Skipped — model declined to translate article ${row.id}.`);
			continue;
		}

		const { ru, kk } = response.parsed_output;
		const titleJson = sqlEscape(JSON.stringify({ en: row.title, ru: ru.title, kk: kk.title }));
		const bodyJson = sqlEscape(JSON.stringify({ en: row.body, ru: ru.body, kk: kk.body }));

		const sql = `UPDATE articles SET title = '${titleJson}', body = '${bodyJson}' WHERE id = ${row.id};`;
		const tmpFile = path.join(os.tmpdir(), `backfill-article-${row.id}-${Date.now()}.sql`);
		fs.writeFileSync(tmpFile, sql);
		try {
			runWranglerInherit(['d1', 'execute', 'finsight-ai-db', dbFlag, '--file', tmpFile]);
		} finally {
			fs.unlinkSync(tmpFile);
		}
	}

	console.log('\nDone.');
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
