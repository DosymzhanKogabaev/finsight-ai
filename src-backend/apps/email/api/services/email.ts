import { AppLanguage, normalizeLanguage } from '@/src-backend/apps/common';
import { EMAIL_TEMPLATES, EmailTemplateData, EmailTemplateId, renderEmail } from '@/src-backend/apps/email/templates';
import { EmailEnv, sendRawEmail } from './transport';

export interface SendEmailParams<K extends EmailTemplateId> {
	to: string;
	template: K;
	data: EmailTemplateData[K];
	/**
	 * Explicit language, or a raw `users.locale` value ("ru-RU") to normalize.
	 * Defaults to English when omitted or unrecognized.
	 */
	language?: AppLanguage | string;
}

/**
 * The one entry point every feature should use to send mail (FIN-66).
 * Generic by design — callers name a template and hand over its data; this
 * resolves the recipient's language, renders through the shared layout, and
 * hands off to the provider.
 *
 * Returns the provider's message id.
 */
export async function sendEmail<K extends EmailTemplateId>(env: EmailEnv, params: SendEmailParams<K>): Promise<string> {
	const language = normalizeLanguage(params.language);
	const render = EMAIL_TEMPLATES[params.template];
	const content = render(params.data, language);
	const rendered = renderEmail(content, language);

	return sendRawEmail(env, { to: params.to, rendered });
}

/**
 * Fire-and-forget variant for paths where a failed email must not fail the
 * request — e.g. a welcome mail should never roll back a successful signup.
 * Pass the result to `ctx.waitUntil()` so the Worker stays alive for it.
 */
export async function sendEmailSafely<K extends EmailTemplateId>(env: EmailEnv, params: SendEmailParams<K>): Promise<void> {
	try {
		await sendEmail(env, params);
	} catch (error) {
		console.error(`Failed to send "${params.template}" email:`, error);
	}
}
