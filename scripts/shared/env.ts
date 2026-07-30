import fs from 'node:fs';

/**
 * Minimal .dev.vars loader for standalone scripts (outside Wrangler, which
 * loads this file itself for the Worker). Not using `dotenv` — the format
 * here is trivial (KEY=VALUE, optional quotes, # comments) and this avoids
 * a dependency for a handful of lines.
 */
export function loadDevVars(filePath = '.dev.vars') {
	const content = fs.readFileSync(filePath, 'utf-8');

	for (const rawLine of content.split('\n')) {
		const line = rawLine.trim();
		if (!line || line.startsWith('#')) continue;

		const eqIndex = line.indexOf('=');
		if (eqIndex === -1) continue;

		const key = line.slice(0, eqIndex).trim();
		let value = line.slice(eqIndex + 1).trim();

		const isQuoted = (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"));
		if (isQuoted) value = value.slice(1, -1);

		if (!process.env[key]) process.env[key] = value;
	}
}
