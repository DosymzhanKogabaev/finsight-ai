import { ServiceException } from '@/src-backend/apps/common';

export class QuotaExceededException extends ServiceException {
	constructor(message: string = 'AI insights quota exceeded for this billing period') {
		super(message, 402);
		this.name = 'QuotaExceededException';
	}
}

export class InsightsGenerationException extends ServiceException {
	constructor(message: string = 'Failed to generate insights') {
		super(message, 502);
		this.name = 'InsightsGenerationException';
	}
}
