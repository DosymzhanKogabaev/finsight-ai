import { ServiceException } from '@/src-backend/apps/common';

/**
 * Raised when the upstream provider rejects a send. 502 rather than 500 —
 * the failure is in a third party, not in this Worker.
 */
export class EmailDeliveryException extends ServiceException {
	constructor(message: string = 'Failed to deliver email') {
		super(message, 502);
		this.name = 'EmailDeliveryException';
	}
}

/** Raised when the Worker is missing the config needed to send at all. */
export class EmailNotConfiguredException extends ServiceException {
	constructor(message: string = 'Email delivery is not configured') {
		super(message, 500);
		this.name = 'EmailNotConfiguredException';
	}
}
