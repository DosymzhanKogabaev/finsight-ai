import { AppLanguage } from '@/src-backend/apps/common';
import { EmailContent } from './layout';
import { renderWelcomeEmail, WelcomeEmailData } from './welcome';

export type { EmailContent, EmailCta, RenderedEmail } from './layout';
export { renderEmail } from './layout';

/**
 * Registry of every transactional email the app can send. Adding one means
 * adding an entry here plus a renderer — the data shape is then enforced at
 * every call site, so a template can't be sent with the wrong fields.
 *
 * Upcoming entries (not built yet, each owned by its own ticket):
 *   verify_email    — FIN-55
 *   insights_digest — FIN-68
 *   billing_receipt — Phase 2 billing
 */
export interface EmailTemplateData {
	welcome: WelcomeEmailData;
}

export type EmailTemplateId = keyof EmailTemplateData;

type TemplateRenderer<K extends EmailTemplateId> = (data: EmailTemplateData[K], language: AppLanguage) => EmailContent;

type TemplateRegistry = { [K in EmailTemplateId]: TemplateRenderer<K> };

export const EMAIL_TEMPLATES: TemplateRegistry = {
	welcome: renderWelcomeEmail,
};
