import { AppLanguage } from '@/src-backend/apps/common';
import { EmailContent } from './layout';

export interface WelcomeEmailData {
	fullName: string;
}

/**
 * First real template, and the reference implementation for the ones that
 * follow (verification in FIN-55, digests in FIN-68, billing receipts in
 * Phase 2): return content per language, let the layout handle presentation.
 */
export function renderWelcomeEmail(data: WelcomeEmailData, language: AppLanguage): EmailContent {
	const name = data.fullName.trim();

	switch (language) {
		case 'ru':
			return {
				subject: 'Добро пожаловать в FinSight AI',
				heading: `Рады видеть вас, ${name}!`,
				paragraphs: [
					'Ваш аккаунт создан. Добавьте первые операции, и приложение начнёт показывать, куда уходят деньги.',
					'Когда наберётся немного истории, вы сможете запросить AI-анализ расходов и советы по накоплениям.',
				],
				footnote: 'Если вы не создавали этот аккаунт, просто проигнорируйте это письмо.',
			};
		case 'kk':
			return {
				subject: 'FinSight AI-ға қош келдіңіз',
				heading: `Сізді көргенімізге қуаныштымыз, ${name}!`,
				paragraphs: [
					'Аккаунтыңыз құрылды. Алғашқы операцияларыңызды қосыңыз, сонда қолданба ақшаңыз қайда кететінін көрсете бастайды.',
					'Біраз тарих жинақталған соң, шығындарыңызға AI талдауын және жинақтау бойынша кеңестер ала аласыз.',
				],
				footnote: 'Егер бұл аккаунтты сіз жасамаған болсаңыз, осы хатты елемей қойыңыз.',
			};
		default:
			return {
				subject: 'Welcome to FinSight AI',
				heading: `Good to have you, ${name}!`,
				paragraphs: [
					'Your account is ready. Add your first few transactions and the app will start showing you where your money actually goes.',
					'Once there is a little history to work with, you can ask for an AI breakdown of your spending and advice on what to do with what is left over.',
				],
				footnote: 'If you did not create this account, you can safely ignore this email.',
			};
	}
}
