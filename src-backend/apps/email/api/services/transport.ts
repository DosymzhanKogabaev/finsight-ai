import { EmailDeliveryException, EmailNotConfiguredException } from '@/src-backend/apps/email/exceptions/email';
import { RenderedEmail } from '@/src-backend/apps/email/templates';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

/**
 * The only config this service needs. Declared narrowly rather than taking
 * the Worker's full `Env` so the module can run anywhere that can supply two
 * strings — the dev CLI passes a plain object, and tests can too. The Worker's
 * `Env` satisfies this structurally, so call sites just pass `env`.
 */
export interface EmailEnv {
	RESEND_API_KEY: string;
	EMAIL_FROM: string;
}

export interface SendRawEmailParams {
	to: string;
	rendered: RenderedEmail;
	/** Overrides EMAIL_FROM; only used by the dev test script. */
	from?: string;
}

/**
 * Resend was chosen over Cloudflare's own Email Service because the latter is
 * still public beta with a documented "APIs may change before GA" caveat, and
 * this pipe carries email verification and (later) billing receipts. Plain
 * fetch rather than the SDK — it's a single POST, and Workers bundles are
 * size-sensitive.
 */
export async function sendRawEmail(env: EmailEnv, { to, rendered, from }: SendRawEmailParams): Promise<string> {
	const apiKey = env.RESEND_API_KEY;
	const sender = from ?? env.EMAIL_FROM;

	if (!apiKey) {
		throw new EmailNotConfiguredException('RESEND_API_KEY is not set');
	}
	if (!sender) {
		throw new EmailNotConfiguredException('EMAIL_FROM is not set');
	}

	const response = await fetch(RESEND_ENDPOINT, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${apiKey}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			from: sender,
			to: [to],
			subject: rendered.subject,
			html: rendered.html,
			text: rendered.text,
		}),
	});

	if (!response.ok) {
		// Resend returns a JSON body with `message` on failure, but don't assume
		// it parses — a gateway error upstream can return HTML instead.
		const raw = await response.text();
		let detail = raw;
		try {
			detail = (JSON.parse(raw) as { message?: string }).message ?? raw;
		} catch {
			// keep raw
		}
		throw new EmailDeliveryException(`Resend rejected the send (${response.status}): ${detail}`);
	}

	const result = (await response.json()) as { id?: string };
	return result.id ?? '';
}
