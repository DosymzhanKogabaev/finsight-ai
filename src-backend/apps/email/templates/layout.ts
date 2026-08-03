/**
 * Shared presentation shell for every transactional email. Templates supply
 * content (heading, paragraphs, optional button); this decides how it looks,
 * so verification mails, digests and billing receipts stay visually
 * consistent without each one re-inventing markup.
 *
 * Email clients are not browsers: styles are inlined, layout is table-based,
 * and there are no external assets. Keep it that way.
 */

const BRAND_PRIMARY = '#2563EB';
const TEXT_PRIMARY = '#111827';
const TEXT_SECONDARY = '#4B5563';
const BORDER = '#E5E7EB';
const PAGE_BG = '#F9FAFB';

export interface EmailCta {
	label: string;
	url: string;
}

export interface EmailContent {
	subject: string;
	heading: string;
	/** Body paragraphs, in order. Plain text — escaped before rendering. */
	paragraphs: string[];
	cta?: EmailCta;
	/** Small print under the button/body, e.g. link expiry notes. */
	footnote?: string;
}

export interface RenderedEmail {
	subject: string;
	html: string;
	text: string;
}

/**
 * Templates are authored in code, not user input, but data interpolated into
 * them (names, amounts) can originate from user records — so escape anyway.
 */
function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function renderHtml(content: EmailContent, footerNote: string): string {
	const paragraphs = content.paragraphs
		.map(
			(p) =>
				`<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${TEXT_PRIMARY};">${escapeHtml(p)}</p>`,
		)
		.join('');

	const cta = content.cta
		? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
				<tr><td style="border-radius:12px;background:${BRAND_PRIMARY};">
					<a href="${escapeHtml(content.cta.url)}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:12px;">${escapeHtml(content.cta.label)}</a>
				</td></tr>
			</table>`
		: '';

	const footnote = content.footnote
		? `<p style="margin:0;font-size:14px;line-height:1.5;color:${TEXT_SECONDARY};">${escapeHtml(content.footnote)}</p>`
		: '';

	return `<!doctype html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.subject)}</title></head>
<body style="margin:0;padding:0;background:${PAGE_BG};">
	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE_BG};padding:32px 16px;">
		<tr><td align="center">
			<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;border:1px solid ${BORDER};">
				<tr><td style="padding:32px 32px 0;">
					<p style="margin:0 0 24px;font-size:18px;font-weight:800;color:${BRAND_PRIMARY};">FinSight AI</p>
					<h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:800;color:${TEXT_PRIMARY};">${escapeHtml(content.heading)}</h1>
				</td></tr>
				<tr><td style="padding:0 32px 32px;">
					${paragraphs}
					${cta}
					${footnote}
				</td></tr>
			</table>
			<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:${TEXT_SECONDARY};max-width:560px;">${escapeHtml(footerNote)}</p>
		</td></tr>
	</table>
</body>
</html>`;
}

function renderText(content: EmailContent, footerNote: string): string {
	const parts = [content.heading, '', ...content.paragraphs];
	if (content.cta) parts.push('', `${content.cta.label}: ${content.cta.url}`);
	if (content.footnote) parts.push('', content.footnote);
	parts.push('', '—', footerNote);
	return parts.join('\n');
}

/**
 * Footers are the one piece of chrome every email shares, so they live here
 * rather than being repeated per template.
 */
const FOOTER_NOTE: Record<string, string> = {
	en: 'You are receiving this because you have a FinSight AI account.',
	ru: 'Вы получили это письмо, потому что у вас есть аккаунт FinSight AI.',
	kk: 'Сізде FinSight AI аккаунты бар болғандықтан осы хатты алдыңыз.',
};

export function renderEmail(content: EmailContent, language: string): RenderedEmail {
	const footerNote = FOOTER_NOTE[language] ?? FOOTER_NOTE.en;
	return {
		subject: content.subject,
		html: renderHtml(content, footerNote),
		text: renderText(content, footerNote),
	};
}
