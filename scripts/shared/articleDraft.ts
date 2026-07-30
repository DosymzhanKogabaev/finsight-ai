import fs from 'node:fs';
import path from 'node:path';
import { ArticleCategory } from './categories';

export const SUPPORTED_LANGUAGES = ['en', 'ru', 'kk'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export interface LocalizedContent {
	title: string;
	body: string;
}

export interface ArticleDraftMeta {
	slug: string;
	category: ArticleCategory;
	reading_time_minutes: number;
	is_premium: boolean;
}

export type ArticleDraft = ArticleDraftMeta & {
	content: Record<SupportedLanguage, LocalizedContent>;
};

// A draft is a directory (not a single file) so each language reads/edits as
// a normal, plain markdown file rather than one delimiter-separated blob —
// meta.json holds the locale-independent fields (slug, category, etc).
function localeFilePath(dir: string, language: SupportedLanguage): string {
	return path.join(dir, `${language}.md`);
}

function serializeLocaleFile(content: LocalizedContent): string {
	return `# ${content.title}\n\n${content.body.trim()}\n`;
}

function parseLocaleFile(fileContents: string, language: SupportedLanguage): LocalizedContent {
	const match = fileContents.match(/^# (.+)\n+([\s\S]*)$/);
	if (!match) {
		throw new Error(`${language}.md must start with "# Title" followed by the body.`);
	}
	const [, title, body] = match;
	return { title: title.trim(), body: body.trim() };
}

export function writeArticleDraftDir(dir: string, draft: ArticleDraft): void {
	fs.mkdirSync(dir, { recursive: true });

	const meta: ArticleDraftMeta = {
		slug: draft.slug,
		category: draft.category,
		reading_time_minutes: draft.reading_time_minutes,
		is_premium: draft.is_premium,
	};
	fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, '\t') + '\n');

	for (const language of SUPPORTED_LANGUAGES) {
		fs.writeFileSync(localeFilePath(dir, language), serializeLocaleFile(draft.content[language]));
	}
}

export function readArticleDraftDir(dir: string): ArticleDraft {
	const metaPath = path.join(dir, 'meta.json');
	if (!fs.existsSync(metaPath)) {
		throw new Error(`${metaPath} not found — expected a draft directory (see draftArticle.ts).`);
	}
	const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as ArticleDraftMeta;

	const content = {} as Record<SupportedLanguage, LocalizedContent>;
	for (const language of SUPPORTED_LANGUAGES) {
		const filePath = localeFilePath(dir, language);
		if (!fs.existsSync(filePath)) {
			throw new Error(`Missing ${filePath}`);
		}
		content[language] = parseLocaleFile(fs.readFileSync(filePath, 'utf-8'), language);
	}

	return { ...meta, content };
}
