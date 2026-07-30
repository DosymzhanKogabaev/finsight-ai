/**
 * Founder-only CLI (FIN-60): publishes a reviewed draft directory (see
 * draftArticle.ts) into the articles table. This is the step that actually
 * makes an article live — run it only after reading/editing the draft
 * yourself. title/body are stored as a JSON blob keyed by locale (the same
 * convention categories.name already uses — see resolveLocalizedText in the
 * backend), which the API resolves per-request based on Accept-Language.
 *
 * Usage:
 *   npm run kb:publish -- scripts/drafts/some-slug [--remote]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ARTICLE_CATEGORIES } from './shared/categories';
import { readArticleDraftDir, SUPPORTED_LANGUAGES } from './shared/articleDraft';

const PUBLISHED_DIR = path.join(process.cwd(), 'scripts/drafts/published');

function sqlEscape(value: string): string {
	return value.replace(/'/g, "''");
}

function localizedJson(fields: Record<string, string>): string {
	return sqlEscape(JSON.stringify(fields));
}

function main() {
	const args = process.argv.slice(2);
	const remote = args.includes('--remote');
	const dir = args.find((arg) => !arg.startsWith('--'));

	if (!dir) {
		throw new Error('Usage: npm run kb:publish -- <draft-directory> [--remote]');
	}
	if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
		throw new Error(`Directory not found: ${dir}`);
	}

	const draft = readArticleDraftDir(dir);

	if (!ARTICLE_CATEGORIES.includes(draft.category)) {
		throw new Error(`Invalid category "${draft.category}" — must be one of: ${ARTICLE_CATEGORIES.join(', ')}`);
	}

	const titleJson = localizedJson(Object.fromEntries(SUPPORTED_LANGUAGES.map((lang) => [lang, draft.content[lang].title])));
	const bodyJson = localizedJson(Object.fromEntries(SUPPORTED_LANGUAGES.map((lang) => [lang, draft.content[lang].body])));

	const sql = `
		INSERT INTO articles (title, slug, category, body, reading_time_minutes, is_premium, published_at)
		VALUES (
			'${titleJson}',
			'${sqlEscape(draft.slug)}',
			'${draft.category}',
			'${bodyJson}',
			${draft.reading_time_minutes},
			${draft.is_premium ? 1 : 0},
			unixepoch()
		);
	`;

	const tmpFile = path.join(os.tmpdir(), `publish-article-${draft.slug}-${Date.now()}.sql`);
	fs.writeFileSync(tmpFile, sql);

	console.log(`Publishing "${draft.content.en.title}" (${draft.slug}) to ${remote ? 'REMOTE' : 'local'} D1...`);

	try {
		execFileSync(
			'npx',
			['wrangler', 'd1', 'execute', 'finsight-ai-db', remote ? '--remote' : '--local', '--file', tmpFile],
			{ stdio: 'inherit' }
		);
	} finally {
		fs.unlinkSync(tmpFile);
	}

	fs.mkdirSync(PUBLISHED_DIR, { recursive: true });
	const publishedPath = path.join(PUBLISHED_DIR, path.basename(dir));
	fs.renameSync(dir, publishedPath);

	console.log(`\nPublished. Draft moved to ${publishedPath}`);
}

try {
	main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
}
