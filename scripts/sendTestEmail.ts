/**
 * Founder-only CLI (FIN-66): sends one real email through the Worker's email
 * service, to check that the Resend key, sender domain and templates all
 * actually work. Exercises the same sendEmail() the app uses rather than
 * re-implementing the send, so a pass here means the app path works too.
 *
 * Usage:
 *   npm run email:test -- --to you@example.com [--template welcome] [--lang ru]
 *
 * Requires RESEND_API_KEY in .dev.vars and EMAIL_FROM (see wrangler.jsonc).
 * With the default onboarding@resend.dev sender, Resend only permits delivery
 * to the address that owns the API key — use a verified domain to send anywhere.
 */
import { sendEmail } from '@/src-backend/apps/email';
import { EMAIL_TEMPLATES, EmailTemplateId } from '@/src-backend/apps/email/templates';
import { loadDevVars } from './shared/env';

const LANGUAGES = ['en', 'ru', 'kk'] as const;
type Language = (typeof LANGUAGES)[number];

/** Sample data per template, so the CLI can render any of them without input. */
const SAMPLE_DATA: { [K in EmailTemplateId]: Parameters<(typeof EMAIL_TEMPLATES)[K]>[0] } = {
	welcome: { fullName: 'Jordan Miles' },
};

function parseArgs() {
	const args = process.argv.slice(2);
	const get = (flag: string) => {
		const i = args.indexOf(flag);
		return i === -1 ? undefined : args[i + 1];
	};

	const to = get('--to');
	const template = (get('--template') ?? 'welcome') as EmailTemplateId;
	const lang = (get('--lang') ?? 'en') as Language;

	if (!to) throw new Error('Missing --to you@example.com');
	if (!(template in EMAIL_TEMPLATES)) {
		throw new Error(`Unknown --template "${template}" (have: ${Object.keys(EMAIL_TEMPLATES).join(', ')})`);
	}
	if (!LANGUAGES.includes(lang)) {
		throw new Error(`Unknown --lang "${lang}" (have: ${LANGUAGES.join(', ')})`);
	}

	return { to, template, lang };
}

async function main() {
	const { to, template, lang } = parseArgs();

	loadDevVars();
	if (!process.env.RESEND_API_KEY) {
		throw new Error('RESEND_API_KEY not found in .dev.vars — see .dev.vars.example');
	}

	const from = process.env.EMAIL_FROM ?? 'FinSight AI <onboarding@resend.dev>';
	const env = { RESEND_API_KEY: process.env.RESEND_API_KEY, EMAIL_FROM: from };

	console.log(`Sending "${template}" (${lang}) to ${to}\n  from: ${from}`);

	const id = await sendEmail(env, {
		to,
		template,
		data: SAMPLE_DATA[template],
		language: lang,
	});

	console.log(`\nSent. Resend message id: ${id || '(none returned)'}`);
}

main().catch((error) => {
	console.error(`\n${error instanceof Error ? error.message : error}`);
	process.exit(1);
});
