import { RouterOpenApiType } from '@/src-backend/types';
import { RegisterAppRoutes } from '../types';
import { PrivateGetArticleAPI, PrivateGetArticlesAPI } from './api/endpoints';

export const registerArticlesRoutes: RegisterAppRoutes = (router: RouterOpenApiType, urlPrefix = null) => {
	router.get(`${urlPrefix}/articles/private`, PrivateGetArticlesAPI);
	router.get(`${urlPrefix}/articles/private/:slug`, PrivateGetArticleAPI);
};
