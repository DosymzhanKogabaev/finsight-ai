import { ServiceException } from '@/src-backend/apps/common';

export class GoalNotFoundException extends ServiceException {
	constructor(message: string = 'Goal not found or not accessible') {
		super(message, 404);
		this.name = 'GoalNotFoundException';
	}
}
