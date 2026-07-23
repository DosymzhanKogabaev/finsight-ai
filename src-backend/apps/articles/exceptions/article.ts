import { ServiceException } from '@/src-backend/apps/common';

export class ArticleNotFoundException extends ServiceException {
	constructor(message: string = 'Article not found or not published') {
		super(message, 404);
		this.name = 'ArticleNotFoundException';
	}
}
